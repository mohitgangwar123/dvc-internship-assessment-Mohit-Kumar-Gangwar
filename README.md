# DVC Internship Assessment

## Candidate Information

**Name:** Mohit Kumar  
**Position Applied:** Web Development Intern  
**Email:** mohitgangwar1942@gmail.com  
**GitHub:** https://github.com/mohitgangwar123   
**Linked-in** https://www.linkedin.com/in/mohit-kumar-b94435246/

## Project Structure

```
dvc-internship-assessment-mohitkumar
│
├── question1
│   ├── index.html
│   └── style.css
│
├── question2
│   └── testimonials-plugin.php
│
├── question3
│   └── weather-dashboard.html
│
└── README.md
```

---

## Overview

This repository contains my solutions for the Web Development Internship technical assessment. I have completed all three questions according to the instructions provided and tried to follow clean coding practices, proper formatting, and responsive design principles.

---

## Question 1 – Responsive Product Card

In this task, I built a responsive product card component using HTML, CSS, and JavaScript.

### What I implemented:

- Semantic HTML5 structure  
- Separate CSS file (mobile-first approach)  
- Responsive design for:
  - Mobile (<768px)
  - Tablet (768px–1023px)
  - Desktop (>1024px)
- Product image with fallback support  
- Original and discounted price with badge  
- Quantity selector (minimum 1, maximum 10)  
- Disabled increment/decrement buttons at limits  
- Add to Cart button with success message  
- Console logging of cart details (product name, quantity, price, total)  

**Technologies Used:** HTML5, CSS3, Vanilla JavaScript  

---

## Question 2 – WordPress Testimonials Plugin

For this task, I created a custom WordPress plugin to manage testimonials.

### Backend (Admin Panel)

- Custom Post Type: **Testimonials**  
- Supports:
  - API Integration & Data Handling  
  - VS-code (testimonial text)  
  - Featured image  
- Custom admin menu icon  
- Gutenberg editor support  

### Custom Fields

Added a meta box with the following fields:

- Client Name (required)  
- Client Position / Title  
- Company Name  
- Rating (1–5 stars dropdown)  

All data is sanitized and secured using nonces.

### Frontend Display

- Shortcode: `[testimonials]`  
- Parameters supported:
  - `count`
  - `orderby`
  - `order`
- Responsive layout  
- Star rating display  
- Client photo (if available)  
- Previous / Next navigation buttons  
- Simple slider functionality  

**Technologies Used:** PHP, WordPress APIs  

---

## Question 3 – Weather Dashboard Application

In this task, I developed a weather dashboard using the OpenWeatherMap API.

### Features Implemented:

- City search with input validation  
- Enter key support  
- Current weather display:
  - City name & country  
  - Date  
  - Temperature  
  - Feels like  
  - Humidity  
  - Wind speed  
  - Pressure  
  - Weather description  
- 5-day forecast section  
- Loading spinner while fetching data  
- Error handling:
  - City not found  
  - Network error  
  - API error  
- LocalStorage to save last searched city  
- Auto-fill last searched city on page load  
- Responsive UI  
- Used async/await with try-catch  

**Technologies Used:** HTML5, CSS3, Vanilla JavaScript, OpenWeatherMap API  

---

## Assumptions

- Internet connection is available for API functionality  
- WordPress supports custom plugins and Gutenberg  
- OpenWeatherMap free API key is used  
- Modern browsers (Chrome, Firefox, Edge) are used for testing  

---

## Estimated Time Spent

| Task        | Time Spent |
|------------|------------|
| Question 1 | 2–3 hours  |
| Question 2 | 4–5 hours  |
| Question 3 | 3–4 hours  |

**Total Time:** Approximately 10–12 hours  

---

## Final Notes

I have tried to keep the code clean, readable, and properly structured. All the requirements mentioned in the assessment have been implemented to the best of my understanding.

Thank you for reviewing my submission.# dvc-internship-assessment-Mohit-Kumar-Gangwar
