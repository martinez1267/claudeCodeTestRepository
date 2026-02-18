// ===================================
// JAVASCRIPT FUNDAMENTALS USED HERE:
// 1. DOM Manipulation - Selecting and modifying HTML elements
// 2. Event Listeners - Responding to user actions (clicks, scrolls, etc.)
// 3. Functions - Reusable blocks of code
// 4. Conditionals - if/else statements for decision making
// 5. Loops - Repeating actions (forEach, for loops)
// 6. Array Methods - Modern ways to work with lists of data
// ===================================

// ===================================
// WAIT FOR PAGE TO LOAD
// This ensures all HTML is loaded before we try to manipulate it
// ===================================
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Website loaded successfully!');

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
        console.log('📱 Mobile menu toggled');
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

    console.log('✅ Navigation initialized');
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

            console.log(`🔍 Filtered by: ${filterValue}`);
        });
    });

    console.log('✅ Portfolio filters initialized');
}

// ===================================
// CONTACT FORM HANDLING
// Submits to the local server, which saves to the database
// and sends an SMS notification to the owner.
// ===================================
function initContactForm() {
    const contactForm = document.getElementById('contactForm');
    const submitBtn   = contactForm.querySelector('button[type="submit"]');

    contactForm.addEventListener('submit', async function(event) {
        event.preventDefault();

        const formData = {
            name:    document.getElementById('name').value.trim(),
            email:   document.getElementById('email').value.trim(),
            phone:   document.getElementById('phone').value.trim(),
            service: document.getElementById('service').value,
            message: document.getElementById('message').value.trim()
        };

        if (!validateForm(formData)) {
            showFormMessage('error', 'Please fill out all required fields correctly.');
            return;
        }

        // Disable button while sending
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';

        try {
            const response = await fetch('/api/tickets', {
                method:  'POST',
                headers: { 'Content-Type': 'application/json' },
                body:    JSON.stringify(formData)
            });

            const data = await response.json();

            if (response.ok) {
                showFormMessage('success', "Thank you! Your request has been received. We'll be in touch soon!");
                contactForm.reset();
            } else {
                showFormMessage('error', data.error || 'Something went wrong. Please try again.');
            }
        } catch (err) {
            showFormMessage('error', 'Unable to send message. Please check your connection and try again.');
        } finally {
            submitBtn.disabled = false;
            submitBtn.innerHTML = '<i class="fas fa-paper-plane"></i> Send Message';
        }
    });

    console.log('Contact form initialized');
}

// HELPER FUNCTION: Validate form data
function validateForm(data) {
    // Check if all required fields are filled
    if (!data.name || !data.email || !data.service || !data.message) {
        return false;
    }

    // REGEX: Check if email is valid format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(data.email)) {
        return false;
    }

    return true;
}

// HELPER FUNCTION: Display form messages
function showFormMessage(type, message) {
    const formMessage = document.getElementById('formMessage');

    // Set message text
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
        console.log('⬆️ Scrolled to top');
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

    console.log('✅ Scroll effects initialized');
}

// ===================================
// SOCIAL MEDIA INTEGRATION
// This demonstrates API concepts and async programming
// ===================================
function initSocialMedia() {
    // PLACEHOLDER: In a real application, you'd fetch data from social media APIs
    // This requires API keys and backend setup

    console.log('📱 Social media integration initialized');

    // Example: Simulating loading social content
    setTimeout(function() {
        loadYouTubeContent();
        loadInstagramContent();
        loadTwitterContent();
    }, 1000);
}

// SIMULATE YouTube content loading
function loadYouTubeContent() {
    const youtubeContent = document.getElementById('youtubeContent');

    // TEMPLATE LITERAL: Modern way to create strings with variables
    const mockVideos = [
        { title: 'Custom PC Build Time-lapse', views: '12K' },
        { title: '3D Printing Tips & Tricks', views: '8.5K' },
        { title: 'IT Troubleshooting Guide', views: '15K' }
    ];

    // CREATE HTML dynamically
    let html = '<div class="video-list">';

    // FOREACH: Loop through videos
    mockVideos.forEach(function(video) {
        html += `
            <div style="padding: 10px; border-bottom: 1px solid #eee;">
                <strong>${video.title}</strong><br>
                <small style="color: #666;">${video.views} views</small>
            </div>
        `;
    });

    html += '</div>';
    youtubeContent.innerHTML = html;

    console.log('✅ YouTube content loaded (mock data)');
}

// SIMULATE Instagram content loading
function loadInstagramContent() {
    const instagramContent = document.getElementById('instagramContent');

    const mockPosts = [
        'Latest PC build for a client 💻',
        'New 3D printer just arrived! 🎉',
        'Working on a cool project... 🔧'
    ];

    let html = '<div class="post-list">';

    mockPosts.forEach(function(post, index) {
        html += `
            <div style="padding: 10px; border-bottom: 1px solid #eee;">
                <p style="margin: 0;">${post}</p>
                <small style="color: #666;">${index + 1} days ago</small>
            </div>
        `;
    });

    html += '</div>';
    instagramContent.innerHTML = html;

    console.log('✅ Instagram content loaded (mock data)');
}

// SIMULATE Twitter content loading
function loadTwitterContent() {
    const twitterContent = document.getElementById('twitterContent');

    const mockTweets = [
        'Just finished an amazing custom build! 🚀',
        'Tips for choosing the right components...',
        'New video coming soon! Stay tuned 📹'
    ];

    let html = '<div class="tweet-list">';

    mockTweets.forEach(function(tweet, index) {
        html += `
            <div style="padding: 10px; border-bottom: 1px solid #eee;">
                <p style="margin: 0;">${tweet}</p>
                <small style="color: #666;">${index + 2}h ago</small>
            </div>
        `;
    });

    html += '</div>';
    twitterContent.innerHTML = html;

    console.log('✅ Twitter content loaded (mock data)');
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
// ===================================
window.addEventListener('load', function() {
    // PERFORMANCE API: Measure page load time
    const loadTime = window.performance.timing.domContentLoadedEventEnd -
                     window.performance.timing.navigationStart;

    console.log(`⚡ Page loaded in ${loadTime}ms`);

    // Log any console errors for debugging
    window.addEventListener('error', function(event) {
        console.error('❌ Error occurred:', event.error);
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
