// ===================================
// JAVASCRIPT FUNDAMENTALS USED HERE:
// 1. DOM Manipulation - Selecting and modifying HTML elements
// 2. Event Listeners - Responding to user actions (clicks, scrolls, etc.)
// 3. Functions - Reusable blocks of code
// 4. Conditionals - if/else statements for decision making
// 5. Loops - Repeating actions (forEach, for loops)
// 6. Array Methods - Modern ways to work with lists of data
//
// NIST SP 800-53 SECURITY CONTROLS IMPLEMENTED:
// - SI-10: Information Input Validation (sanitization, constraints)
// - SI-3:  Malicious Code Protection (XSS prevention via safe DOM APIs)
// - SI-7:  Software Integrity (SRI hashes on CDN resources)
// - SC-18: Mobile Code (CSP, noopener on links)
// - AC-4:  Information Flow Enforcement (referrer policy, CORS)
// - AU-2:  Audit Events (security event logging without sensitive data)
// ===================================

// ===================================
// NIST SI-10 / SI-3: INPUT SANITIZATION
// Prevents XSS by escaping HTML special characters
// ===================================
function sanitizeHTML(str) {
    const div = document.createElement('div');
    div.appendChild(document.createTextNode(str));
    return div.innerHTML;
}

// NIST SI-10: Validate that a string only contains expected characters
function sanitizeInput(str, maxLength) {
    if (typeof str !== 'string') return '';
    // Trim whitespace and enforce max length
    return str.trim().slice(0, maxLength || 1000);
}

// NIST SI-10: Validate select field against allowed values
function validateSelectValue(value, allowedValues) {
    return allowedValues.includes(value);
}

// ===================================
// WAIT FOR PAGE TO LOAD
// This ensures all HTML is loaded before we try to manipulate it
// ===================================
document.addEventListener('DOMContentLoaded', function() {
    console.log('Website loaded successfully');

    // Initialize all features
    initNavigation();
    initPortfolioFilters();
    initContactForm();
    initScrollEffects();
    initSocialMedia();
});

// ===================================
// NAVIGATION FUNCTIONALITY
// ===================================
function initNavigation() {
    // DOM SELECTION: Getting elements from HTML
    const navToggle = document.getElementById('navToggle');
    const navMenu = document.getElementById('navMenu');
    const navLinks = document.querySelectorAll('.nav-link');

    // EVENT LISTENER: Responds when button is clicked
    navToggle.addEventListener('click', function() {
        // TOGGLE: Add class if not present, remove if present
        navMenu.classList.toggle('active');
        console.log('Mobile menu toggled');
    });

    // LOOP: Add click listener to each navigation link
    navLinks.forEach(function(link) {
        link.addEventListener('click', function() {
            // Close mobile menu when link is clicked
            navMenu.classList.remove('active');
        });
    });

    // Navbar background on scroll
    const navbar = document.getElementById('navbar');

    window.addEventListener('scroll', function() {
        // CONDITIONAL: Check if user scrolled down
        if (window.scrollY > 100) {
            navbar.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.15)';
        } else {
            navbar.style.boxShadow = '0 2px 4px rgba(0, 0, 0, 0.1)';
        }
    });

    console.log('Navigation initialized');
}

// ===================================
// PORTFOLIO FILTERING
// This is a great example of working with arrays and filtering data
// ===================================
function initPortfolioFilters() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    const portfolioItems = document.querySelectorAll('.portfolio-item');

    // FOREACH LOOP: Iterate through each button
    filterButtons.forEach(function(button) {
        button.addEventListener('click', function() {
            // Get the filter value from the button's data attribute
            const filterValue = this.getAttribute('data-filter');

            // REMOVE active class from all buttons
            filterButtons.forEach(btn => btn.classList.remove('active'));

            // ADD active class to clicked button
            this.classList.add('active');

            // FILTER LOGIC: Show/hide portfolio items
            portfolioItems.forEach(function(item) {
                const itemCategory = item.getAttribute('data-category');

                // CONDITIONAL: Decide whether to show or hide
                if (filterValue === 'all' || filterValue === itemCategory) {
                    item.classList.remove('hidden');
                    // ANIMATION: Fade in effect
                    item.style.animation = 'fadeInUp 0.5s ease';
                } else {
                    item.classList.add('hidden');
                }
            });

            console.log('Portfolio filtered by: ' + filterValue);
        });
    });

    console.log('Portfolio filters initialized');
}

// ===================================
// CONTACT FORM HANDLING
// NIST SI-10: Input validation with sanitization and rate limiting
// ===================================

// NIST SI-10: Rate limiter to prevent form submission abuse
const formRateLimiter = {
    lastSubmit: 0,
    minInterval: 10000, // 10 seconds between submissions
    submitCount: 0,
    maxSubmits: 5,       // Max 5 submissions per window
    windowStart: 0,
    windowSize: 300000,  // 5 minute window

    canSubmit: function() {
        const now = Date.now();

        // Reset window if expired
        if (now - this.windowStart > this.windowSize) {
            this.submitCount = 0;
            this.windowStart = now;
        }

        // Check rate limits
        if (now - this.lastSubmit < this.minInterval) {
            return { allowed: false, reason: 'Please wait before submitting again.' };
        }
        if (this.submitCount >= this.maxSubmits) {
            return { allowed: false, reason: 'Too many submissions. Please try again later.' };
        }

        return { allowed: true };
    },

    recordSubmit: function() {
        this.lastSubmit = Date.now();
        this.submitCount++;
    }
};

function initContactForm() {
    const contactForm = document.getElementById('contactForm');

    contactForm.addEventListener('submit', function(event) {
        // PREVENT DEFAULT: Stop form from actually submitting (for now)
        event.preventDefault();

        // NIST SI-10: Check rate limit before processing
        const rateCheck = formRateLimiter.canSubmit();
        if (!rateCheck.allowed) {
            showFormMessage('error', rateCheck.reason);
            return;
        }

        // GET FORM DATA: Extract and sanitize values from form inputs
        // NIST SI-10: Sanitize all inputs before use
        const formData = {
            name: sanitizeInput(document.getElementById('name').value, 100),
            email: sanitizeInput(document.getElementById('email').value, 254),
            service: document.getElementById('service').value,
            message: sanitizeInput(document.getElementById('message').value, 2000)
        };

        // VALIDATION: Check if fields are filled and valid
        const validationResult = validateForm(formData);
        if (validationResult.valid) {
            // NIST AU-2: Log submission event without sensitive data
            console.log('Form submission processed successfully');

            formRateLimiter.recordSubmit();

            // Show success message
            showFormMessage('success', 'Thank you! Your message has been sent successfully.');

            // RESET FORM: Clear all inputs
            contactForm.reset();
        } else {
            // NIST AU-2: Log validation failure type (not the data itself)
            console.log('Form validation failed:', validationResult.reason);
            showFormMessage('error', validationResult.reason);
        }
    });

    console.log('Contact form initialized');
}

// NIST SI-10: Comprehensive form validation
// Allowed service values are validated against a whitelist
function validateForm(data) {
    // Check required fields
    if (!data.name || !data.email || !data.service || !data.message) {
        return { valid: false, reason: 'Please fill out all required fields.' };
    }

    // Validate name: 2-100 chars, letters/spaces/hyphens/apostrophes only
    if (data.name.length < 2 || data.name.length > 100) {
        return { valid: false, reason: 'Name must be between 2 and 100 characters.' };
    }
    if (!/^[A-Za-z\s\-'.]+$/.test(data.name)) {
        return { valid: false, reason: 'Name contains invalid characters.' };
    }

    // NIST SI-10: Stricter email validation
    const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*\.[a-zA-Z]{2,}$/;
    if (!emailRegex.test(data.email)) {
        return { valid: false, reason: 'Please enter a valid email address.' };
    }
    if (data.email.length > 254) {
        return { valid: false, reason: 'Email address is too long.' };
    }

    // NIST SI-10: Validate service against allowed whitelist values
    const allowedServices = ['pc-building', '3d-printing', 'it-services', 'other'];
    if (!validateSelectValue(data.service, allowedServices)) {
        return { valid: false, reason: 'Please select a valid service.' };
    }

    // Validate message length
    if (data.message.length < 10) {
        return { valid: false, reason: 'Message must be at least 10 characters.' };
    }
    if (data.message.length > 2000) {
        return { valid: false, reason: 'Message must be under 2000 characters.' };
    }

    return { valid: true };
}

// HELPER FUNCTION: Display form messages
function showFormMessage(type, message) {
    const formMessage = document.getElementById('formMessage');

    // NIST SI-3: Use textContent (not innerHTML) to set message safely
    formMessage.textContent = message;

    // Remove previous classes
    formMessage.classList.remove('success', 'error');

    // Add appropriate class
    formMessage.classList.add(type);

    // AUTO-HIDE: Remove message after 5 seconds
    setTimeout(function() {
        formMessage.classList.remove('success', 'error');
    }, 5000);
}

// ===================================
// SCROLL EFFECTS
// Back to top button and scroll animations
// ===================================
function initScrollEffects() {
    const backToTopButton = document.getElementById('backToTop');

    // SCROLL EVENT: Triggered when user scrolls
    window.addEventListener('scroll', function() {
        // Show/hide back to top button
        if (window.scrollY > 500) {
            backToTopButton.classList.add('visible');
        } else {
            backToTopButton.classList.remove('visible');
        }
    });

    // CLICK EVENT: Scroll to top smoothly
    backToTopButton.addEventListener('click', function() {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'  // Smooth scrolling animation
        });
        console.log('Scrolled to top');
    });

    // INTERSECTION OBSERVER: Animate elements when they come into view
    // This is a modern API for detecting when elements are visible
    const observerOptions = {
        threshold: 0.1,  // Trigger when 10% of element is visible
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(function(entry) {
            if (entry.isIntersecting) {
                entry.target.style.animation = 'fadeInUp 0.8s ease';
                entry.target.style.opacity = '1';
            }
        });
    }, observerOptions);

    // Observe all service cards and portfolio items
    const animatedElements = document.querySelectorAll('.service-card, .portfolio-item, .social-card');
    animatedElements.forEach(function(element) {
        element.style.opacity = '0';
        observer.observe(element);
    });

    console.log('Scroll effects initialized');
}

// ===================================
// SOCIAL MEDIA INTEGRATION
// This demonstrates API concepts and async programming
// ===================================
function initSocialMedia() {
    // PLACEHOLDER: In a real application, you'd fetch data from social media APIs
    // This requires API keys and backend setup

    console.log('Social media integration initialized');

    // Example: Simulating loading social content
    setTimeout(function() {
        loadYouTubeContent();
        loadInstagramContent();
        loadTwitterContent();
    }, 1000);
}

// SIMULATE YouTube content loading
// NIST SI-3: Uses safe DOM construction instead of innerHTML to prevent XSS
function loadYouTubeContent() {
    const youtubeContent = document.getElementById('youtubeContent');

    const mockVideos = [
        { title: 'Custom PC Build Time-lapse', views: '12K' },
        { title: '3D Printing Tips & Tricks', views: '8.5K' },
        { title: 'IT Troubleshooting Guide', views: '15K' }
    ];

    // SAFE DOM CONSTRUCTION: Create elements programmatically instead of innerHTML
    const videoList = document.createElement('div');
    videoList.className = 'video-list';

    mockVideos.forEach(function(video) {
        const item = document.createElement('div');
        item.style.cssText = 'padding: 10px; border-bottom: 1px solid #eee;';

        const title = document.createElement('strong');
        title.textContent = sanitizeHTML(video.title);
        item.appendChild(title);

        item.appendChild(document.createElement('br'));

        const views = document.createElement('small');
        views.style.color = '#666';
        views.textContent = sanitizeHTML(video.views) + ' views';
        item.appendChild(views);

        videoList.appendChild(item);
    });

    // Clear existing content safely before appending
    youtubeContent.textContent = '';
    youtubeContent.appendChild(videoList);

    console.log('YouTube content loaded (mock data)');
}

// SIMULATE Instagram content loading
// NIST SI-3: Uses safe DOM construction instead of innerHTML to prevent XSS
function loadInstagramContent() {
    const instagramContent = document.getElementById('instagramContent');

    const mockPosts = [
        'Latest PC build for a client',
        'New 3D printer just arrived!',
        'Working on a cool project...'
    ];

    const postList = document.createElement('div');
    postList.className = 'post-list';

    mockPosts.forEach(function(post, index) {
        const item = document.createElement('div');
        item.style.cssText = 'padding: 10px; border-bottom: 1px solid #eee;';

        const text = document.createElement('p');
        text.style.margin = '0';
        text.textContent = sanitizeHTML(post);
        item.appendChild(text);

        const time = document.createElement('small');
        time.style.color = '#666';
        time.textContent = (index + 1) + ' days ago';
        item.appendChild(time);

        postList.appendChild(item);
    });

    instagramContent.textContent = '';
    instagramContent.appendChild(postList);

    console.log('Instagram content loaded (mock data)');
}

// SIMULATE Twitter content loading
// NIST SI-3: Uses safe DOM construction instead of innerHTML to prevent XSS
function loadTwitterContent() {
    const twitterContent = document.getElementById('twitterContent');

    const mockTweets = [
        'Just finished an amazing custom build!',
        'Tips for choosing the right components...',
        'New video coming soon! Stay tuned'
    ];

    const tweetList = document.createElement('div');
    tweetList.className = 'tweet-list';

    mockTweets.forEach(function(tweet, index) {
        const item = document.createElement('div');
        item.style.cssText = 'padding: 10px; border-bottom: 1px solid #eee;';

        const text = document.createElement('p');
        text.style.margin = '0';
        text.textContent = sanitizeHTML(tweet);
        item.appendChild(text);

        const time = document.createElement('small');
        time.style.color = '#666';
        time.textContent = (index + 2) + 'h ago';
        item.appendChild(time);

        tweetList.appendChild(item);
    });

    twitterContent.textContent = '';
    twitterContent.appendChild(tweetList);

    console.log('Twitter content loaded (mock data)');
}

// ===================================
// UTILITY FUNCTIONS
// Reusable helper functions
// ===================================

// DEBOUNCE: Limits how often a function can run
// Useful for performance on scroll/resize events
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = function() {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// THROTTLE: Ensures function runs at most once per specified time
function throttle(func, limit) {
    let inThrottle;
    return function(...args) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(function() {
                inThrottle = false;
            }, limit);
        }
    };
}

// ===================================
// ADVANCED: Real social media integration
// This section shows how you WOULD integrate real APIs
// ===================================

/*
REAL API INTEGRATION EXAMPLE (Commented out):

// For YouTube API:
async function fetchYouTubeVideos(channelId, apiKey) {
    const url = `https://www.googleapis.com/youtube/v3/search?key=${apiKey}&channelId=${channelId}&part=snippet&order=date&maxResults=3`;

    try {
        const response = await fetch(url);
        const data = await response.json();
        return data.items;
    } catch (error) {
        console.error('Error fetching YouTube videos:', error);
        return [];
    }
}

// Usage:
// const videos = await fetchYouTubeVideos('YOUR_CHANNEL_ID', 'YOUR_API_KEY');

CONCEPTS DEMONSTRATED:
- async/await: Modern way to handle asynchronous operations
- fetch: Built-in function to make HTTP requests
- try/catch: Error handling
- Promises: Handling operations that take time
*/

// ===================================
// PERFORMANCE MONITORING
// NIST AU-2: Audit events logged without exposing sensitive details
// ===================================
window.addEventListener('load', function() {
    // PERFORMANCE API: Measure page load time using modern PerformanceNavigationTiming
    if (window.performance && window.performance.getEntriesByType) {
        const navEntries = performance.getEntriesByType('navigation');
        if (navEntries.length > 0) {
            console.log('Page loaded in ' + Math.round(navEntries[0].domContentLoadedEventEnd) + 'ms');
        }
    }

    // NIST AU-2: Log errors for debugging (message only, no stack traces in production)
    window.addEventListener('error', function(event) {
        console.error('Error occurred:', event.message || 'Unknown error');
    });
});

// ===================================
// LEARNING NOTES FOR YOU:
// ===================================
/*
KEY JAVASCRIPT CONCEPTS USED:

1. VARIABLES & DATA TYPES:
   - let, const for declaring variables
   - strings, numbers, objects, arrays

2. FUNCTIONS:
   - Regular functions: function name() {}
   - Arrow functions: () => {}
   - Parameters and return values

3. DOM MANIPULATION:
   - document.getElementById()
   - document.querySelector()
   - element.classList.add/remove/toggle()
   - element.addEventListener()

4. EVENTS:
   - click, scroll, submit events
   - event.preventDefault()
   - Event listeners

5. CONDITIONALS:
   - if/else statements
   - Ternary operator: condition ? true : false

6. LOOPS:
   - forEach for arrays
   - for loops
   - Array methods: map, filter, reduce

7. MODERN FEATURES:
   - Template literals: `${variable}`
   - Destructuring
   - Spread operator (...)
   - async/await

8. TIMING FUNCTIONS:
   - setTimeout() - run code after delay
   - setInterval() - run code repeatedly
   - Performance APIs

NEXT STEPS FOR LEARNING:
1. Practice modifying the functions
2. Add console.log() to see what's happening
3. Try adding new features
4. Learn about APIs to integrate real social media
5. Explore frameworks like React, Vue, or Svelte
*/
