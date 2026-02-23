<?php
/**
 * Plugin Name: Testimonials Manager
 * Plugin URI: https://yourwebsite.com/
 * Description: Complete testimonials management system with custom post type, meta boxes, and responsive slider
 * Version: 1.0.0
 * Author: Mohit Kumar
 * Author URI: https://yourwebsite.com/
 * License: GPL v2 or later
 * Text Domain: testimonials-manager
 */

// Prevent direct access - security measure
if (!defined('ABSPATH')) {
    exit;
}

/**
 * MAIN PLUGIN CLASS
 */
class Testimonials_Manager {
    
    /**
     * Constructor - Initialize all hooks
     */
    public function __construct() {
        // PART A: Register Custom Post Type
        add_action('init', array($this, 'register_testimonial_post_type'));
        
        // PART B: Add Meta Boxes
        add_action('add_meta_boxes', array($this, 'add_testimonial_meta_boxes'));
        
        // Save meta data
        add_action('save_post_testimonial', array($this, 'save_testimonial_meta'));
        
        // Add custom columns in admin
        add_filter('manage_testimonial_posts_columns', array($this, 'add_custom_columns'));
        add_action('manage_testimonial_posts_custom_column', array($this, 'render_custom_columns'), 10, 2);
        
        // PART C & D: Register Shortcode
        add_shortcode('testimonials', array($this, 'render_testimonials_shortcode'));
        
        // Enqueue frontend styles (inline CSS)
        add_action('wp_enqueue_scripts', array($this, 'add_inline_styles'));
        
        // Enqueue frontend scripts
        add_action('wp_footer', array($this, 'add_slider_script'));
    }
    
    /**
     * ============================================
     * PART A: CUSTOM POST TYPE REGISTRATION
     * ============================================
     */
    public function register_testimonial_post_type() {
        
        $labels = array(
            'name'                  => _x('Testimonials', 'Post type general name', 'testimonials-manager'),
            'singular_name'         => _x('Testimonial', 'Post type singular name', 'testimonials-manager'),
            'menu_name'             => _x('Testimonials', 'Admin Menu text', 'testimonials-manager'),
            'name_admin_bar'        => _x('Testimonial', 'Add New on Toolbar', 'testimonials-manager'),
            'add_new'               => __('Add New Testimonial', 'testimonials-manager'),
            'add_new_item'          => __('Add New Testimonial', 'testimonials-manager'),
            'new_item'              => __('New Testimonial', 'testimonials-manager'),
            'edit_item'             => __('Edit Testimonial', 'testimonials-manager'),
            'view_item'             => __('View Testimonial', 'testimonials-manager'),
            'all_items'             => __('All Testimonials', 'testimonials-manager'),
            'search_items'          => __('Search Testimonials', 'testimonials-manager'),
            'not_found'             => __('No testimonials found.', 'testimonials-manager'),
            'not_found_in_trash'    => __('No testimonials found in Trash.', 'testimonials-manager'),
            'featured_image'        => __('Client Photo', 'testimonials-manager'),
            'set_featured_image'    => __('Set client photo', 'testimonials-manager'),
            'remove_featured_image' => __('Remove client photo', 'testimonials-manager'),
            'use_featured_image'    => __('Use as client photo', 'testimonials-manager'),
        );
        
        $args = array(
            'labels'              => $labels,
            'public'              => true,
            'publicly_queryable'  => true,
            'show_ui'             => true,
            'show_in_menu'        => true,
            'query_var'           => true,
            'rewrite'             => array('slug' => 'testimonial'),
            'capability_type'     => 'post',
            'has_archive'         => true,
            'hierarchical'        => false,
            'menu_position'       => 25,
            'menu_icon'           => 'dashicons-format-quote', // Custom icon
            'supports'            => array(
                'title',           // Client name
                'editor',          // Testimonial text
                'thumbnail',       // Client photo
                'revisions',
            ),
            'show_in_rest'        => true, // Gutenberg support
            'rest_base'           => 'testimonials',
        );
        
        register_post_type('testimonial', $args);
    }
    
    /**
     * ============================================
     * PART B: ADD META BOXES
     * ============================================
     */
    public function add_testimonial_meta_boxes() {
        // Main meta box for client details
        add_meta_box(
            'testimonial_client_details',
            __('👤 Client Details', 'testimonials-manager'),
            array($this, 'render_client_details_meta_box'),
            'testimonial',
            'normal',
            'high'
        );
        
        // Rating meta box in sidebar
        add_meta_box(
            'testimonial_rating',
            __('⭐ Rating', 'testimonials-manager'),
            array($this, 'render_rating_meta_box'),
            'testimonial',
            'side',
            'default'
        );
    }
    
    /**
     * Render Client Details Meta Box
     */
    public function render_client_details_meta_box($post) {
        // Add nonce for security
        wp_nonce_field('testimonial_client_details', 'testimonial_client_details_nonce');
        
        // Get saved values
        $client_name = get_post_meta($post->ID, '_client_name', true);
        $client_position = get_post_meta($post->ID, '_client_position', true);
        $company_name = get_post_meta($post->ID, '_company_name', true);
        ?>
        <div style="padding: 10px;">
            <style>
                .testimonial-field-row {
                    margin-bottom: 15px;
                }
                .testimonial-field-row label {
                    display: block;
                    font-weight: 600;
                    margin-bottom: 5px;
                }
                .testimonial-field-row input[type="text"] {
                    width: 100%;
                    max-width: 400px;
                    padding: 8px;
                    border: 1px solid #ddd;
                    border-radius: 4px;
                }
                .required-star {
                    color: #cc0000;
                    margin-left: 3px;
                }
                .field-hint {
                    color: #666;
                    font-size: 12px;
                    margin-top: 3px;
                }
            </style>
            
            <!-- Client Name (Required) -->
            <div class="testimonial-field-row">
                <label for="client_name">
                    Client Name <span class="required-star">*</span>
                </label>
                <input type="text" 
                       id="client_name" 
                       name="client_name" 
                       value="<?php echo esc_attr($client_name); ?>" 
                       placeholder="e.g., John Doe"
                       required>
                <div class="field-hint">Required field</div>
            </div>
            
            <!-- Client Position/Title -->
            <div class="testimonial-field-row">
                <label for="client_position">Position/Title</label>
                <input type="text" 
                       id="client_position" 
                       name="client_position" 
                       value="<?php echo esc_attr($client_position); ?>" 
                       placeholder="e.g., CEO, Founder">
            </div>
            
            <!-- Company Name -->
            <div class="testimonial-field-row">
                <label for="company_name">Company Name</label>
                <input type="text" 
                       id="company_name" 
                       name="company_name" 
                       value="<?php echo esc_attr($company_name); ?>" 
                       placeholder="e.g., ABC Corp">
            </div>
        </div>
        <?php
    }
    
    /**
     * Render Rating Meta Box
     */
    public function render_rating_meta_box($post) {
        // Add nonce for security
        wp_nonce_field('testimonial_rating', 'testimonial_rating_nonce');
        
        // Get saved rating
        $rating = get_post_meta($post->ID, '_rating', true);
        ?>
        <div style="padding: 10px;">
            <style>
                .rating-option {
                    margin-bottom: 8px;
                }
                .rating-option label {
                    display: flex;
                    align-items: center;
                    cursor: pointer;
                }
                .rating-option input[type="radio"] {
                    margin-right: 8px;
                }
                .stars-preview {
                    color: #ffb900;
                    font-size: 16px;
                    letter-spacing: 2px;
                    margin-left: 8px;
                }
            </style>
            
            <?php for ($i = 5; $i >= 1; $i--): ?>
                <div class="rating-option">
                    <label>
                        <input type="radio" 
                               name="rating" 
                               value="<?php echo $i; ?>" 
                               <?php checked($rating, $i); ?>>
                        <span><?php echo $i; ?> Star<?php echo $i > 1 ? 's' : ''; ?></span>
                        <span class="stars-preview">
                            <?php echo str_repeat('★', $i) . str_repeat('☆', 5 - $i); ?>
                        </span>
                    </label>
                </div>
            <?php endfor; ?>
        </div>
        <?php
    }
    
    /**
     * Save Testimonial Meta Data
     */
    public function save_testimonial_meta($post_id) {
        
        // Check if this is an autosave
        if (defined('DOING_AUTOSAVE') && DOING_AUTOSAVE) {
            return;
        }
        
        // Check user permissions
        if (!current_user_can('edit_post', $post_id)) {
            return;
        }
        
        // Save Client Details
        if (isset($_POST['testimonial_client_details_nonce']) && 
            wp_verify_nonce($_POST['testimonial_client_details_nonce'], 'testimonial_client_details')) {
            
            // Save Client Name (Required)
            if (isset($_POST['client_name'])) {
                update_post_meta($post_id, '_client_name', sanitize_text_field($_POST['client_name']));
            }
            
            // Save Position
            if (isset($_POST['client_position'])) {
                update_post_meta($post_id, '_client_position', sanitize_text_field($_POST['client_position']));
            }
            
            // Save Company
            if (isset($_POST['company_name'])) {
                update_post_meta($post_id, '_company_name', sanitize_text_field($_POST['company_name']));
            }
        }
        
        // Save Rating
        if (isset($_POST['testimonial_rating_nonce']) && 
            wp_verify_nonce($_POST['testimonial_rating_nonce'], 'testimonial_rating')) {
            
            if (isset($_POST['rating'])) {
                $rating = intval($_POST['rating']);
                if ($rating >= 1 && $rating <= 5) {
                    update_post_meta($post_id, '_rating', $rating);
                }
            }
        }
    }
    
    /**
     * Add Custom Columns to Admin List
     */
    public function add_custom_columns($columns) {
        $new_columns = array();
        
        $new_columns['cb'] = $columns['cb'];
        $new_columns['title'] = __('Client Name', 'testimonials-manager');
        $new_columns['photo'] = __('Photo', 'testimonials-manager');
        $new_columns['rating'] = __('Rating', 'testimonials-manager');
        $new_columns['position'] = __('Position', 'testimonials-manager');
        $new_columns['company'] = __('Company', 'testimonials-manager');
        $new_columns['date'] = $columns['date'];
        
        return $new_columns;
    }
    
    /**
     * Render Custom Column Content
     */
    public function render_custom_columns($column, $post_id) {
        switch ($column) {
            case 'photo':
                if (has_post_thumbnail($post_id)) {
                    echo get_the_post_thumbnail($post_id, array(50, 50), array('style' => 'border-radius: 50%; width:40px; height:40px;'));
                } else {
                    echo '<div style="width:40px;height:40px;background:#ddd;border-radius:50%;display:flex;align-items:center;justify-content:center;">📷</div>';
                }
                break;
                
            case 'rating':
                $rating = get_post_meta($post_id, '_rating', true);
                if ($rating) {
                    echo '<span style="color:#ffb900;">' . str_repeat('★', $rating) . '</span>';
                    echo '<span style="color:#ddd;">' . str_repeat('☆', 5 - $rating) . '</span>';
                } else {
                    echo '—';
                }
                break;
                
            case 'position':
                echo esc_html(get_post_meta($post_id, '_client_position', true));
                break;
                
            case 'company':
                echo esc_html(get_post_meta($post_id, '_company_name', true));
                break;
        }
    }
    
    /**
     * ============================================
     * PART C & D: SHORTCODE WITH PARAMETERS
     * ============================================
     */
    public function render_testimonials_shortcode($atts) {
        
        // Parse shortcode attributes with defaults
        $atts = shortcode_atts(array(
            'count'   => -1,  // -1 means all
            'orderby' => 'date',
            'order'   => 'DESC',
        ), $atts, 'testimonials');
        
        // Build query arguments
        $args = array(
            'post_type'      => 'testimonial',
            'posts_per_page' => $atts['count'],
            'orderby'        => $atts['orderby'],
            'order'          => $atts['order'],
            'post_status'    => 'publish',
        );
        
        // Get testimonials
        $testimonials = new WP_Query($args);
        
        // Start output buffering
        ob_start();
        
        if ($testimonials->have_posts()) {
            
            // Generate unique ID for this slider
            $slider_id = 'testimonials-slider-' . uniqid();
            ?>
            
            <div class="testimonials-container" id="<?php echo $slider_id; ?>">
                
                <div class="testimonials-wrapper">
                    <div class="testimonials-track">
                        <?php while ($testimonials->have_posts()): $testimonials->the_post(); 
                            $post_id = get_the_ID();
                            $client_name = get_post_meta($post_id, '_client_name', true) ?: get_the_title();
                            $client_position = get_post_meta($post_id, '_client_position', true);
                            $company_name = get_post_meta($post_id, '_company_name', true);
                            $rating = get_post_meta($post_id, '_rating', true);
                            $testimonial_text = get_the_content();
                            $client_photo = get_the_post_thumbnail_url($post_id, 'thumbnail');
                        ?>
                        
                        <div class="testimonial-slide">
                            <div class="testimonial-card">
                                
                                <?php if ($client_photo): ?>
                                <div class="testimonial-photo">
                                    <img src="<?php echo esc_url($client_photo); ?>" 
                                         alt="<?php echo esc_attr($client_name); ?>">
                                </div>
                                <?php endif; ?>
                                
                                <?php if ($rating): ?>
                                <div class="testimonial-rating">
                                    <?php 
                                    for ($i = 1; $i <= 5; $i++) {
                                        if ($i <= $rating) {
                                            echo '<span class="star filled">★</span>';
                                        } else {
                                            echo '<span class="star">☆</span>';
                                        }
                                    }
                                    ?>
                                </div>
                                <?php endif; ?>
                                
                                <div class="testimonial-text">
                                    "<?php echo wp_kses_post($testimonial_text); ?>"
                                </div>
                                
                                <div class="testimonial-author">
                                    <h4 class="testimonial-name"><?php echo esc_html($client_name); ?></h4>
                                    
                                    <?php if ($client_position || $company_name): ?>
                                    <div class="testimonial-info">
                                        <?php 
                                        if ($client_position) {
                                            echo esc_html($client_position);
                                        }
                                        if ($client_position && $company_name) {
                                            echo ', ';
                                        }
                                        if ($company_name) {
                                            echo '<span class="company">' . esc_html($company_name) . '</span>';
                                        }
                                        ?>
                                    </div>
                                    <?php endif; ?>
                                </div>
                            </div>
                        </div>
                        
                        <?php endwhile; wp_reset_postdata(); ?>
                    </div>
                </div>
                
                <?php if ($testimonials->post_count > 1): ?>
                <!-- Navigation Controls -->
                <div class="testimonials-nav">
                    <button class="nav-prev" onclick="moveSlide('<?php echo $slider_id; ?>', -1)">← Prev</button>
                    
                    <div class="nav-dots">
                        <?php for ($i = 0; $i < $testimonials->post_count; $i++): ?>
                        <span class="nav-dot <?php echo $i === 0 ? 'active' : ''; ?>" 
                              onclick="goToSlide('<?php echo $slider_id; ?>', <?php echo $i; ?>)"></span>
                        <?php endfor; ?>
                    </div>
                    
                    <button class="nav-next" onclick="moveSlide('<?php echo $slider_id; ?>', 1)">Next →</button>
                </div>
                <?php endif; ?>
            </div>
            
            <?php
        } else {
            echo '<p style="text-align:center; padding:30px;">No testimonials found.</p>';
        }
        
        return ob_get_clean();
    }
    
    /**
     * Add Inline CSS for Frontend
     */
    public function add_inline_styles() {
        ?>
        <style>
            /* Testimonials Container */
            .testimonials-container {
                max-width: 1200px;
                margin: 30px auto;
                position: relative;
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            }
            
            /* Slider Wrapper */
            .testimonials-wrapper {
                overflow: hidden;
                position: relative;
            }
            
            .testimonials-track {
                display: flex;
                transition: transform 0.5s ease;
                gap: 30px;
            }
            
            /* Testimonial Slide */
            .testimonial-slide {
                flex: 0 0 calc(33.333% - 20px);
                min-width: 280px;
            }
            
            /* Testimonial Card */
            .testimonial-card {
                background: #fff;
                border-radius: 15px;
                padding: 25px;
                box-shadow: 0 5px 20px rgba(0,0,0,0.1);
                height: 100%;
                display: flex;
                flex-direction: column;
                border: 1px solid #eee;
            }
            
            .testimonial-card:hover {
                transform: translateY(-5px);
                box-shadow: 0 10px 30px rgba(0,0,0,0.15);
            }
            
            /* Client Photo */
            .testimonial-photo {
                width: 80px;
                height: 80px;
                margin: 0 auto 15px;
                border-radius: 50%;
                overflow: hidden;
                border: 3px solid #fff;
                box-shadow: 0 5px 10px rgba(0,0,0,0.1);
            }
            
            .testimonial-photo img {
                width: 100%;
                height: 100%;
                object-fit: cover;
            }
            
            /* Rating Stars */
            .testimonial-rating {
                text-align: center;
                margin-bottom: 15px;
            }
            
            .testimonial-rating .star {
                font-size: 20px;
                margin: 0 2px;
            }
            
            .testimonial-rating .star.filled {
                color: #ffb900;
            }
            
            .testimonial-rating .star:not(.filled) {
                color: #ddd;
            }
            
            /* Testimonial Text */
            .testimonial-text {
                font-size: 1rem;
                line-height: 1.6;
                color: #555;
                margin-bottom: 20px;
                font-style: italic;
                flex: 1;
            }
            
            /* Author Info */
            .testimonial-author {
                text-align: center;
                border-top: 1px solid #eee;
                padding-top: 15px;
            }
            
            .testimonial-name {
                font-size: 1.1rem;
                font-weight: 700;
                color: #333;
                margin-bottom: 5px;
            }
            
            .testimonial-info {
                font-size: 0.9rem;
                color: #777;
            }
            
            .testimonial-info .company {
                font-weight: 600;
                color: #0073aa;
            }
            
            /* Navigation Controls */
            .testimonials-nav {
                display: flex;
                align-items: center;
                justify-content: center;
                gap: 20px;
                margin-top: 30px;
            }
            
            .nav-prev, .nav-next {
                background: #0073aa;
                color: white;
                border: none;
                padding: 8px 20px;
                border-radius: 25px;
                cursor: pointer;
                font-size: 0.95rem;
                transition: all 0.3s ease;
            }
            
            .nav-prev:hover, .nav-next:hover {
                background: #005a87;
                transform: scale(1.05);
            }
            
            .nav-dots {
                display: flex;
                gap: 8px;
            }
            
            .nav-dot {
                width: 10px;
                height: 10px;
                background: #ddd;
                border-radius: 50%;
                cursor: pointer;
                transition: all 0.3s ease;
            }
            
            .nav-dot:hover {
                background: #999;
                transform: scale(1.2);
            }
            
            .nav-dot.active {
                background: #0073aa;
                transform: scale(1.3);
            }
            
            /* Responsive Design */
            @media screen and (max-width: 992px) {
                .testimonial-slide {
                    flex: 0 0 calc(50% - 15px);
                }
            }
            
            @media screen and (max-width: 768px) {
                .testimonial-slide {
                    flex: 0 0 100%;
                }
                
                .testimonials-nav {
                    gap: 10px;
                }
            }
        </style>
        <?php
    }
    
    /**
     * Add Slider JavaScript
     */
    public function add_slider_script() {
        ?>
        <script>
        // Slider functionality for all testimonials sliders
        window.testimonialsSliders = window.testimonialsSliders || {};
        
        window.moveSlide = function(sliderId, direction) {
            const container = document.getElementById(sliderId);
            if (!container) return;
            
            const track = container.querySelector('.testimonials-track');
            const slides = container.querySelectorAll('.testimonial-slide');
            const dots = container.querySelectorAll('.nav-dot');
            
            if (!track || slides.length === 0) return;
            
            // Get current index
            let currentIndex = parseInt(track.getAttribute('data-index') || '0');
            
            // Calculate new index
            let newIndex = currentIndex + direction;
            
            // Boundary check
            if (newIndex < 0) newIndex = 0;
            if (newIndex >= slides.length) newIndex = slides.length - 1;
            
            // Move slider
            track.style.transform = `translateX(-${newIndex * 100}%)`;
            track.setAttribute('data-index', newIndex);
            
            // Update dots
            dots.forEach((dot, index) => {
                dot.classList.toggle('active', index === newIndex);
            });
        };
        
        window.goToSlide = function(sliderId, index) {
            const container = document.getElementById(sliderId);
            if (!container) return;
            
            const track = container.querySelector('.testimonials-track');
            const slides = container.querySelectorAll('.testimonial-slide');
            const dots = container.querySelectorAll('.nav-dot');
            
            if (!track || slides.length === 0) return;
            
            // Move to specific slide
            track.style.transform = `translateX(-${index * 100}%)`;
            track.setAttribute('data-index', index);
            
            // Update dots
            dots.forEach((dot, i) => {
                dot.classList.toggle('active', i === index);
            });
        };
        
        // Initialize all sliders
        document.addEventListener('DOMContentLoaded', function() {
            const sliders = document.querySelectorAll('.testimonials-container');
            
            sliders.forEach(slider => {
                const track = slider.querySelector('.testimonials-track');
                if (track) {
                    track.setAttribute('data-index', '0');
                }
            });
        });
        </script>
        <?php
    }
}

// Initialize the plugin
new Testimonials_Manager();