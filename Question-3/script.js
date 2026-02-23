/**
 * ============================================
 * WEATHER DASHBOARD - COMPLETE JAVASCRIPT
 * ============================================
 * Features:
 * - Search by city name
 * - Current weather display
 * - 5-day forecast
 * - Loading states
 * - Error handling
 * - Local storage
 * - Responsive design
 * - Accessibility
 */

// ============================================
// CONFIGURATION - 🔴 IMPORTANT: ADD YOUR API KEY HERE
// ============================================

// Get your free API key from https://openweathermap.org/api
const API_KEY = "570f5df2e0b4c1d6744ebdc1f8224288";  // <--- REPLACE THIS WITH YOUR ACTUAL API KEY

const API_BASE = 'https://api.openweathermap.org/data/2.5';

// ============================================
// DOM ELEMENTS - GET ALL ELEMENTS FROM HTML
// ============================================

// Search elements
const cityInput = document.getElementById('cityInput');
const searchBtn = document.getElementById('searchBtn');
const searchError = document.getElementById('searchError');

// API message
const apiMessage = document.getElementById('apiMessage');

// Loading and error elements
const loading = document.getElementById('loading');
const error = document.getElementById('error');
const errorTitle = document.getElementById('errorTitle');
const errorMessage = document.getElementById('errorMessage');

// Current weather elements
const weatherCard = document.getElementById('weatherCard');
const cityName = document.getElementById('cityName');
const currentDate = document.getElementById('currentDate');
const weatherIcon = document.getElementById('weatherIcon');
const temperature = document.getElementById('temperature');
const feelsLike = document.getElementById('feelsLike');
const mainDesc = document.getElementById('mainDesc');
const subDesc = document.getElementById('subDesc');
const humidity = document.getElementById('humidity');
const windSpeed = document.getElementById('windSpeed');
const pressure = document.getElementById('pressure');
const visibility = document.getElementById('visibility');

// Forecast elements
const forecast = document.getElementById('forecast');
const forecastGrid = document.getElementById('forecastGrid');

// ============================================
// HELPER FUNCTIONS
// ============================================

/**
 * Get weather icon emoji based on weather condition
 * @param {string} condition - Weather main condition (Clear, Clouds, Rain, etc.)
 * @param {boolean} isNight - Whether it's night time
 * @returns {string} - Emoji icon
 */
function getWeatherIcon(condition, isNight = false) {
    const iconMap = {
        'Clear': isNight ? '🌙' : '☀️',
        'Clouds': '☁️',
        'Rain': '🌧️',
        'Drizzle': '🌦️',
        'Thunderstorm': '⛈️',
        'Snow': '❄️',
        'Mist': '🌫️',
        'Fog': '🌫️',
        'Haze': '🌫️',
        'Smoke': '🌫️',
        'Dust': '🌪️',
        'Sand': '🌪️',
        'Ash': '🌋',
        'Squall': '💨',
        'Tornado': '🌪️'
    };
    
    return iconMap[condition] || '☀️';
}

/**
 * Format timestamp to readable date
 * @param {number} timestamp - Unix timestamp
 * @returns {string} - Formatted date (e.g., "Monday, 23 February 2026")
 */
function formatDate(timestamp) {
    const date = new Date(timestamp * 1000);
    return date.toLocaleDateString('en-US', { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    });
}

/**
 * Get day name from timestamp
 * @param {number} timestamp - Unix timestamp
 * @returns {string} - Day name (e.g., "Monday")
 */
function getDayName(timestamp) {
    const date = new Date(timestamp * 1000);
    return date.toLocaleDateString('en-US', { weekday: 'long' });
}

/**
 * Convert Kelvin to Celsius
 * @param {number} kelvin - Temperature in Kelvin
 * @returns {number} - Temperature in Celsius (rounded)
 */
function kToC(kelvin) {
    return Math.round(kelvin - 273.15);
}

/**
 * Update body background based on weather condition
 * @param {string} condition - Weather main condition
 */
function updateBackground(condition) {
    const body = document.body;
    body.className = ''; // Remove all classes
    
    if (condition.includes('Clear')) {
        body.classList.add('sunny');
    } else if (condition.includes('Clouds')) {
        body.classList.add('cloudy');
    } else if (condition.includes('Rain') || condition.includes('Drizzle')) {
        body.classList.add('rainy');
    } else if (condition.includes('Thunderstorm')) {
        body.classList.add('thunderstorm');
    } else if (condition.includes('Snow')) {
        body.classList.add('snowy');
    } else {
        body.classList.add('cloudy');
    }
}

/**
 * Show error message
 * @param {string} title - Error title
 * @param {string} message - Error message
 */
function showError(title, message) {
    errorTitle.textContent = title;
    errorMessage.textContent = message;
    error.classList.add('show');
    
    // Auto-hide after 5 seconds
    setTimeout(() => {
        error.classList.remove('show');
    }, 5000);
}

/**
 * Hide all weather displays
 */
function hideWeatherDisplays() {
    weatherCard.classList.remove('show');
    forecast.classList.remove('show');
}

// ============================================
// LOCAL STORAGE FUNCTIONS
// ============================================

/**
 * Load last searched city from localStorage
 */
function loadLastCity() {
    try {
        const lastCity = localStorage.getItem('lastSearchedCity');
        if (lastCity) {
            cityInput.value = lastCity;
            // Automatically search for last city
            searchWeather(lastCity);
        }
    } catch (e) {
        console.log('LocalStorage not available:', e);
    }
}

/**
 * Save city to localStorage
 * @param {string} city - City name to save
 */
function saveCityToStorage(city) {
    try {
        localStorage.setItem('lastSearchedCity', city);
    } catch (e) {
        console.log('LocalStorage not available:', e);
    }
}

// ============================================
// API CALL FUNCTIONS
// ============================================

/**
 * Fetch current weather data from API
 * @param {string} city - City name
 * @returns {Promise} - Weather data
 */
async function fetchCurrentWeather(city) {
    const url = `${API_BASE}/weather?q=${encodeURIComponent(city)}&appid=${API_KEY}`;
    const response = await fetch(url);
    
    if (!response.ok) {
        if (response.status === 404) {
            throw new Error('City not found');
        } else if (response.status === 401) {
            throw new Error('Invalid API key');
        } else {
            throw new Error('Failed to fetch weather data');
        }
    }
    
    return await response.json();
}

/**
 * Fetch 5-day forecast data from API
 * @param {string} city - City name
 * @returns {Promise} - Forecast data
 */
async function fetchForecast(city) {
    const url = `${API_BASE}/forecast?q=${encodeURIComponent(city)}&appid=${API_KEY}`;
    const response = await fetch(url);
    
    if (!response.ok) {
        throw new Error('Failed to fetch forecast');
    }
    
    return await response.json();
}

// ============================================
// DISPLAY FUNCTIONS
// ============================================

/**
 * Display current weather data in the UI
 * @param {Object} data - Weather data from API
 */
function displayCurrentWeather(data) {
    const city = data.name + (data.sys.country ? `, ${data.sys.country}` : '');
    const weatherMain = data.weather[0].main;
    const weatherDesc = data.weather[0].description;
    const isNight = data.weather[0].icon.includes('n');
    
    // Update UI elements
    cityName.textContent = city;
    currentDate.textContent = formatDate(data.dt);
    weatherIcon.textContent = getWeatherIcon(weatherMain, isNight);
    temperature.textContent = `${kToC(data.main.temp)}°C`;
    feelsLike.textContent = `Feels like ${kToC(data.main.feels_like)}°C`;
    mainDesc.textContent = weatherDesc;
    subDesc.textContent = weatherMain;
    humidity.textContent = `${data.main.humidity}%`;
    windSpeed.textContent = `${Math.round(data.wind.speed * 3.6)} km/h`; // Convert m/s to km/h
    pressure.textContent = `${data.main.pressure} hPa`;
    visibility.textContent = `${(data.visibility / 1000).toFixed(1)} km`;
    
    // Update background
    updateBackground(weatherMain);
    
    // Show weather card
    weatherCard.classList.add('show');
}

/**
 * Display 5-day forecast data in the UI
 * @param {Object} data - Forecast data from API
 */
function displayForecast(data) {
    // Clear previous forecast
    forecastGrid.innerHTML = '';
    
    // Get one forecast per day (approx every 24 hours)
    const dailyForecasts = {};
    
    data.list.forEach(item => {
        const date = new Date(item.dt * 1000).toDateString();
        if (!dailyForecasts[date]) {
            dailyForecasts[date] = item;
        }
    });
    
    // Take first 5 days
    const forecasts = Object.values(dailyForecasts).slice(0, 5);
    
    // Create forecast cards
    forecasts.forEach(day => {
        const weatherMain = day.weather[0].main;
        const weatherDesc = day.weather[0].description;
        const isNight = day.weather[0].icon.includes('n');
        
        const card = document.createElement('div');
        card.className = 'forecast-card';
        card.setAttribute('role', 'article');
        card.setAttribute('aria-label', `Forecast for ${getDayName(day.dt)}`);
        
        card.innerHTML = `
            <div class="forecast-day">${getDayName(day.dt)}</div>
            <div class="forecast-icon" aria-hidden="true">${getWeatherIcon(weatherMain, isNight)}</div>
            <div class="forecast-temp" aria-label="Temperature ${kToC(day.main.temp)} degrees Celsius">${kToC(day.main.temp)}°C</div>
            <div class="forecast-desc" aria-label="${weatherDesc}">${weatherDesc}</div>
        `;
        
        forecastGrid.appendChild(card);
    });
    
    // Show forecast section
    forecast.classList.add('show');
}

// ============================================
// MAIN SEARCH FUNCTION
// ============================================

/**
 * Search weather for a city
 * @param {string} city - City name to search
 */
async function searchWeather(city) {
    // Validate input
    if (!city || city.trim() === '') {
        searchError.classList.add('show');
        setTimeout(() => searchError.classList.remove('show'), 3000);
        return;
    }

    // Trim city name
    city = city.trim();

    // Hide previous weather and show loading
    hideWeatherDisplays();
    error.classList.remove('show');
    loading.classList.add('show');

    try {
        // Fetch current weather and forecast in parallel for better performance
        const [currentData, forecastData] = await Promise.all([
            fetchCurrentWeather(city),
            fetchForecast(city)
        ]);

        // Save to localStorage
        saveCityToStorage(city);

        // Display data
        displayCurrentWeather(currentData);
        displayForecast(forecastData);

        // Hide API message if visible
        apiMessage.style.display = 'none';

    } catch (err) {
        console.error('Weather fetch error:', err);
        
        // Handle different error types
        if (err.message === 'City not found') {
            showError('City Not Found', `"${city}" doesn't exist. Please check the spelling.`);
        } else if (err.message === 'Invalid API key') {
            showError('Invalid API Key', 'Please add a valid OpenWeatherMap API key in script.js');
        } else if (err.message === 'Failed to fetch') {
            showError('Network Error', 'Please check your internet connection.');
        } else {
            showError('Error', err.message || 'Something went wrong. Please try again.');
        }
    } finally {
        // Hide loading spinner
        loading.classList.remove('show');
    }
}

// ============================================
// EVENT LISTENERS
// ============================================

// Search button click
searchBtn.addEventListener('click', () => {
    searchWeather(cityInput.value);
});

// Enter key press in input field
cityInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        searchWeather(cityInput.value);
    }
});

// Clear search error when user starts typing
cityInput.addEventListener('input', () => {
    searchError.classList.remove('show');
});

// ============================================
// KEYBOARD ACCESSIBILITY
// ============================================

// Add keyboard support for buttons
searchBtn.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        searchWeather(cityInput.value);
    }
});

// ============================================
// INITIALIZATION
// ============================================

// Check if API key is set
if (API_KEY === 'Default') {
    apiMessage.style.display = 'block';
    console.warn('⚠️ Please add your OpenWeatherMap API key in script.js');
} else {
    apiMessage.style.display = 'none';
    // Load last searched city
    loadLastCity();
}

// Log to console (as required in assignment)
console.log