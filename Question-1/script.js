/**
 * ============================================
 * SHOPEASY - COMPLETE FUNCTIONALITY
 * Includes: Navbar, Cart, Search, Products
 * ============================================
 */

// Wait for DOM to load
document.addEventListener('DOMContentLoaded', function() {
    
    // ========================================
    // ELEMENTS
    // ========================================
    const minusButtons = document.querySelectorAll('.minus-btn');
    const plusButtons = document.querySelectorAll('.plus-btn');
    const addToCartButtons = document.querySelectorAll('.add-to-cart-btn');
    const menuToggle = document.getElementById('menuToggle');
    const navLinks = document.getElementById('navLinks');
    const cartIcon = document.getElementById('cartIcon');
    const cartCount = document.getElementById('cartCount');
    const searchInput = document.getElementById('searchInput');
    const searchBtn = document.getElementById('searchBtn');
    const productCards = document.querySelectorAll('.product-card');
    
    // Cart items array
    let cartItems = [];
    
    // ========================================
    // NAVBAR - MOBILE MENU TOGGLE
    // ========================================
    if (menuToggle) {
        menuToggle.addEventListener('click', function() {
            navLinks.classList.toggle('active');
            // Change icon
            const icon = this.querySelector('i');
            if (navLinks.classList.contains('active')) {
                icon.classList.remove('fa-bars');
                icon.classList.add('fa-times');
            } else {
                icon.classList.remove('fa-times');
                icon.classList.add('fa-bars');
            }
        });
    }
    
    // Close menu when clicking outside
    document.addEventListener('click', function(event) {
        if (navLinks && navLinks.classList.contains('active')) {
            if (!navLinks.contains(event.target) && !menuToggle.contains(event.target)) {
                navLinks.classList.remove('active');
                const icon = menuToggle.querySelector('i');
                icon.classList.remove('fa-times');
                icon.classList.add('fa-bars');
            }
        }
    });
    
    // Close menu when window resizes to desktop
    window.addEventListener('resize', function() {
        if (window.innerWidth > 768 && navLinks.classList.contains('active')) {
            navLinks.classList.remove('active');
            const icon = menuToggle.querySelector('i');
            icon.classList.remove('fa-times');
            icon.classList.add('fa-bars');
        }
    });
    
    // ========================================
    // SEARCH FUNCTIONALITY
    // ========================================
    function performSearch() {
        const searchTerm = searchInput.value.toLowerCase().trim();
        
        productCards.forEach(card => {
            const productName = card.getAttribute('data-name') || '';
            const productTitle = card.querySelector('.product-card__title').textContent.toLowerCase();
            const productDesc = card.querySelector('.product-card__desc').textContent.toLowerCase();
            
            // Check if search term matches any product data
            const matches = productName.includes(searchTerm) || 
                           productTitle.includes(searchTerm) || 
                           productDesc.includes(searchTerm);
            
            if (searchTerm === '') {
                card.style.display = 'flex';
            } else {
                card.style.display = matches ? 'flex' : 'none';
            }
        });
        
        // Check if any products are visible
        const visibleProducts = Array.from(productCards).filter(card => card.style.display !== 'none');
        const productsGrid = document.getElementById('productsGrid');
        
        // Remove existing "no results" message
        const existingMessage = document.querySelector('.no-results');
        if (existingMessage) {
            existingMessage.remove();
        }
        
        // Show "no results" message if needed
        if (visibleProducts.length === 0 && searchTerm !== '') {
            const noResults = document.createElement('div');
            noResults.className = 'no-results';
            noResults.innerHTML = `
                <i class="fas fa-search" style="font-size: 3rem; color: #cbd5e1; margin-bottom: 15px;"></i>
                <h3>No products found for "${searchTerm}"</h3>
                <p>Try different keywords or browse our categories</p>
            `;
            productsGrid.appendChild(noResults);
        }
    }
    
    // Search on button click
    if (searchBtn) {
        searchBtn.addEventListener('click', performSearch);
    }
    
    // Search on Enter key
    if (searchInput) {
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                performSearch();
            }
        });
        
        // Clear search functionality
        searchInput.addEventListener('input', function() {
            if (this.value === '') {
                productCards.forEach(card => card.style.display = 'flex');
                const existingMessage = document.querySelector('.no-results');
                if (existingMessage) {
                    existingMessage.remove();
                }
            }
        });
    }
    
    // ========================================
    // QUANTITY BUTTON FUNCTIONS
    // ========================================
    
    // Update button states based on quantity
    function updateButtonStates(productId) {
        const input = document.querySelector(`#qty${productId}`);
        const minusBtn = document.querySelector(`.minus-btn[data-product="${productId}"]`);
        const plusBtn = document.querySelector(`.plus-btn[data-product="${productId}"]`);
        
        if (!input || !minusBtn || !plusBtn) return;
        
        const currentValue = parseInt(input.value);
        
        // Disable minus if quantity is 1
        minusBtn.disabled = currentValue <= 1;
        
        // Disable plus if quantity is 10
        plusBtn.disabled = currentValue >= 10;
    }
    
    // Initialize all button states
    for (let i = 1; i <= 10; i++) {
        updateButtonStates(i);
    }
    
    // Decrease quantity
    minusButtons.forEach(button => {
        button.addEventListener('click', function() {
            const productId = this.getAttribute('data-product');
            const input = document.querySelector(`#qty${productId}`);
            
            if (!input) return;
            
            let currentValue = parseInt(input.value);
            
            if (currentValue > 1) {
                currentValue--;
                input.value = currentValue;
                updateButtonStates(productId);
            }
        });
    });
    
    // Increase quantity
    plusButtons.forEach(button => {
        button.addEventListener('click', function() {
            const productId = this.getAttribute('data-product');
            const input = document.querySelector(`#qty${productId}`);
            
            if (!input) return;
            
            let currentValue = parseInt(input.value);
            
            if (currentValue < 10) {
                currentValue++;
                input.value = currentValue;
                updateButtonStates(productId);
            }
        });
    });
    
    // ========================================
    // ADD TO CART FUNCTIONALITY
    // ========================================
    addToCartButtons.forEach(button => {
        button.addEventListener('click', function() {
            // Get product details
            const productId = this.getAttribute('data-product');
            const productName = this.getAttribute('data-name');
            const productPrice = parseFloat(this.getAttribute('data-price'));
            const quantity = parseInt(document.querySelector(`#qty${productId}`).value);
            const totalPrice = productPrice * quantity;
            
            // Create cart item
            const cartItem = {
                id: productId,
                name: productName,
                quantity: quantity,
                unitPrice: productPrice,
                totalPrice: totalPrice,
                formattedPrice: `$${totalPrice.toFixed(2)}`
            };
            
            // Add to cart array
            cartItems.push(cartItem);
            
            // Update cart count
            cartCount.textContent = cartItems.length;
            
            // ========================================
            // LOG TO CONSOLE (ASSESSMENT REQUIREMENT)
            // ========================================
            console.log('='.repeat(50));
            console.log('🛒 ITEM ADDED TO CART');
            console.log('='.repeat(50));
            console.log(`Product ID    : ${productId}`);
            console.log(`Product Name  : ${productName}`);
            console.log(`Quantity      : ${quantity}`);
            console.log(`Unit Price    : $${productPrice.toFixed(2)}`);
            console.log(`Total Price   : $${totalPrice.toFixed(2)}`);
            console.log(`Time Added    : ${new Date().toLocaleString()}`);
            console.log(`Cart Total    : ${cartItems.length} item(s)`);
            console.log('='.repeat(50));
            
            // Show success message
            const successDiv = document.getElementById(`success-${productId}`);
            if (successDiv) {
                successDiv.textContent = `✓ Added ${quantity} × ${productName} to cart!`;
                successDiv.classList.add('show');
                
                setTimeout(() => {
                    successDiv.classList.remove('show');
                }, 3000);
            }
            
            // Button animation
            this.style.transform = 'scale(0.95)';
            setTimeout(() => {
                this.style.transform = 'scale(1)';
            }, 200);
        });
    });
    
    // ========================================
    // CART ICON CLICK
    // ========================================
    if (cartIcon) {
        cartIcon.addEventListener('click', function() {
            if (cartItems.length === 0) {
                alert('🛒 Your cart is empty! Add some products.');
            } else {
                let message = '🛍️ YOUR CART:\n\n';
                let totalAmount = 0;
                
                cartItems.forEach((item, index) => {
                    message += `${index + 1}. ${item.name} - Qty: ${item.quantity} - ${item.formattedPrice}\n`;
                    totalAmount += item.totalPrice;
                });
                
                message += `\n💰 Total: $${totalAmount.toFixed(2)}`;
                message += `\n📦 Items: ${cartItems.length}`;
                
                alert(message);
                
                // Log cart to console
                console.log('='.repeat(50));
                console.log('📊 CURRENT CART SUMMARY');
                console.log('='.repeat(50));
                cartItems.forEach((item, index) => {
                    console.log(`${index + 1}. ${item.name} | Qty: ${item.quantity} | $${item.totalPrice.toFixed(2)}`);
                });
                console.log('='.repeat(50));
                console.log(`TOTAL: $${totalAmount.toFixed(2)} (${cartItems.length} items)`);
            }
        });
    }
    
    // ========================================
    // KEYBOARD ACCESSIBILITY
    // ========================================
    const allButtons = document.querySelectorAll('button');
    allButtons.forEach(button => {
        button.addEventListener('keydown', function(event) {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                this.click();
            }
        });
    });
    
    // ========================================
    // NAVIGATION LINKS ACTIVE STATE
    // ========================================
    const navLinks_ = document.querySelectorAll('.nav-link');
    navLinks_.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            navLinks_.forEach(l => l.classList.remove('active'));
            this.classList.add('active');
            
            // Close mobile menu if open
            if (window.innerWidth <= 768 && navLinks.classList.contains('active')) {
                navLinks.classList.remove('active');
                const icon = menuToggle.querySelector('i');
                icon.classList.remove('fa-times');
                icon.classList.add('fa-bars');
            }
        });
    });
    
    // ========================================
    // INITIALIZATION
    // ========================================
    console.log('✅ ShopEasy initialized with navbar and 10 products');
    console.log('ℹ️ Use search bar to filter products');
    console.log('ℹ️ Click cart icon to view cart summary');
});