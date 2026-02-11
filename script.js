/**
 * Event-Driven Portfolio Website
 * Demonstrates: Scroll, Click, IntersectionObserver, Keyboard, Mouse, and Window events
 */

document.addEventListener('DOMContentLoaded', () => {
    // Initialize all event-driven components
    initParallaxHero();
    initSidebar();
    initVideoPlayer();
    initSkillsAnimation();
    initProjectCards();
    initContactForm();
    initScrollAnimations();
});

/**
 * SCROLL EVENTS - Parallax Hero Effect
 */
function initParallaxHero() {
    const hero = document.querySelector('.hero');
    const heroBg = document.querySelector('.hero-bg');
    const scrollIndicator = document.querySelector('.scroll-indicator');

    if (!hero || !heroBg) return;

    let ticking = false;
    const parallaxSpeed = 0.5;

    function updateParallax() {
        const rect = hero.getBoundingClientRect();
        // Only apply parallax when hero is in viewport
        if (rect.top < window.innerHeight && rect.bottom > 0) {
            const translateY = rect.top * parallaxSpeed;
            heroBg.style.transform = `translateY(${translateY}px) scale(1.1)`;
        }
        ticking = false;
    }

    function onScroll() {
        if (!ticking) {
            window.requestAnimationFrame(updateParallax);
            ticking = true;
        }
    }

    // Hide scroll indicator on scroll
    function hideScrollIndicator() {
        if (scrollIndicator) {
            scrollIndicator.style.opacity = '0';
            scrollIndicator.style.transition = 'opacity 0.5s ease';
        }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('scroll', hideScrollIndicator, { passive: true });

    // Initial update
    onScroll();

    // Enhanced parallax on mouse move (additional scroll event effect)
    document.addEventListener('mousemove', (e) => {
        const rect = hero.getBoundingClientRect();
        if (rect.top < window.innerHeight && rect.bottom > 0) {
            const mouseX = (e.clientX / window.innerWidth - 0.5) * 20;
            const mouseY = (e.clientY / window.innerHeight - 0.5) * 20;
            heroBg.style.transform = `translateY(${rect.top * parallaxSpeed}px) scale(1.1) translate(${mouseX}px, ${mouseY}px)`;
        }
    });
}

/**
 * CLICK EVENTS - Sidebar Navigation
 */
function initSidebar() {
    const hamburger = document.querySelector('.hamburger');
    const sidebar = document.querySelector('.sidebar');
    const sidebarOverlay = document.querySelector('.sidebar-overlay');
    const sidebarLinks = document.querySelectorAll('.sidebar-nav a');

    if (!hamburger || !sidebar) return;

    // Toggle sidebar on hamburger click
    hamburger.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleSidebar();
    });

    // Close sidebar on overlay click
    sidebarOverlay.addEventListener('click', closeSidebar);

    // Close sidebar on link click
    sidebarLinks.forEach(link => {
        link.addEventListener('click', () => {
            closeSidebar();
        });
    });

    // Toggle function
    function toggleSidebar() {
        const isOpen = sidebar.classList.contains('open');

        if (isOpen) {
            closeSidebar();
        } else {
            openSidebar();
        }
    }

    function openSidebar() {
        sidebar.classList.add('open');
        sidebarOverlay.classList.add('active');
        hamburger.classList.add('active');
        hamburger.setAttribute('aria-expanded', 'true');
        hamburger.setAttribute('aria-label', 'Close navigation menu');
        document.body.style.overflow = 'hidden';
    }

    function closeSidebar() {
        sidebar.classList.remove('open');
        sidebarOverlay.classList.remove('active');
        hamburger.classList.remove('active');
        hamburger.setAttribute('aria-expanded', 'false');
        hamburger.setAttribute('aria-label', 'Open navigation menu');
        document.body.style.overflow = '';
    }

    // Outside click detection
    document.addEventListener('click', (e) => {
        if (sidebar.classList.contains('open') &&
            !sidebar.contains(e.target) &&
            !hamburger.contains(e.target)) {
            closeSidebar();
        }
    });

    // Window resize - close sidebar on desktop
    window.addEventListener('resize', () => {
        if (window.innerWidth > 768 && sidebar.classList.contains('open')) {
            closeSidebar();
        }
    });

    // Store references for keyboard events
    window.sidebarAPI = { toggleSidebar, openSidebar, closeSidebar };
}

/**
 * KEYBOARD EVENTS - Navigation & Accessibility
 */
document.addEventListener('keydown', (e) => {
    const sidebar = document.querySelector('.sidebar');
    const sections = document.querySelectorAll('section[id]');
    let currentSectionIndex = 0;

    // Find current section
    sections.forEach((section, index) => {
        const rect = section.getBoundingClientRect();
        if (rect.top <= window.innerHeight / 2) {
            currentSectionIndex = index;
        }
    });

    // ESC - Close sidebar
    if (e.key === 'Escape') {
        if (sidebar && sidebar.classList.contains('open') && window.sidebarAPI) {
            window.sidebarAPI.closeSidebar();
        }
    }

    // Arrow Down - Next section
    if (e.key === 'ArrowDown' && e.altKey) {
        e.preventDefault();
        if (currentSectionIndex < sections.length - 1) {
            sections[currentSectionIndex + 1].scrollIntoView({ behavior: 'smooth' });
        }
    }

    // Arrow Up - Previous section
    if (e.key === 'ArrowUp' && e.altKey) {
        e.preventDefault();
        if (currentSectionIndex > 0) {
            sections[currentSectionIndex - 1].scrollIntoView({ behavior: 'smooth' });
        }
    }

    // Tab navigation within sidebar
    if (sidebar && sidebar.classList.contains('open')) {
        const firstLink = sidebar.querySelector('a');
        const lastLink = sidebar.querySelectorAll('a');

        if (e.key === 'Tab' && !e.shiftKey && document.activeElement === lastLink[lastLink.length - 1]) {
            e.preventDefault();
            firstLink.focus();
        }
    }
});

/**
 
 * INTERSECTION OBSERVER - Video Auto Play/Pause
 */
function initVideoPlayer() {
    const video = document.getElementById('featured-video');
    const playPauseBtn = document.getElementById('play-pause-btn');
    const muteBtn = document.getElementById('mute-btn');
    const videoOverlay = document.querySelector('.video-overlay');
    const progressBar = document.querySelector('.progress-bar');
    const videoTime = document.querySelector('.video-time');

    if (!video) return;

    let isAutoPlaying = false;

    // Intersection Observer for auto-play/pause
    const videoObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                // Video is visible - auto play with sound off
                if (!isAutoPlaying) {
                    video.muted = true;
                    video.play().catch(() => {
                        // Autoplay was prevented
                    });
                    isAutoPlaying = true;
                    updatePlayPauseButton(true);
                }
            } else {
                // Video is not visible - pause
                if (isAutoPlaying) {
                    video.pause();
                    isAutoPlaying = false;
                    updatePlayPauseButton(false);
                }
            }
        });
    }, {
        threshold: 0.5,
        rootMargin: '0px'
    });

    videoObserver.observe(video);

    // Click to play/pause overlay
    if (videoOverlay) {
        videoOverlay.addEventListener('click', () => {
            togglePlayPause();
        });
    }

    // Play/Pause button click
    if (playPauseBtn) {
        playPauseBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            togglePlayPause();
        });
    }

    function togglePlayPause() {
        if (video.paused) {
            video.play();
            videoOverlay.classList.add('hidden');
            updatePlayPauseButton(true);
        } else {
            video.pause();
            videoOverlay.classList.remove('hidden');
            updatePlayPauseButton(false);
        }
    }

    function updatePlayPauseButton(isPlaying) {
        const playIcon = playPauseBtn.querySelector('.play-icon');
        const pauseIcon = playPauseBtn.querySelector('.pause-icon');

        if (isPlaying) {
            playIcon.style.display = 'none';
            pauseIcon.style.display = 'block';
            playPauseBtn.setAttribute('aria-label', 'Pause video');
        } else {
            playIcon.style.display = 'block';
            pauseIcon.style.display = 'none';
            playPauseBtn.setAttribute('aria-label', 'Play video');
        }
    }

    // Mute button
    if (muteBtn) {
        muteBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            video.muted = !video.muted;
            updateMuteButton();
        });
    }

    function updateMuteButton() {
        const volumeIcon = muteBtn.querySelector('.volume-icon');
        const muteIcon = muteBtn.querySelector('.mute-icon');

        if (video.muted) {
            volumeIcon.style.display = 'none';
            muteIcon.style.display = 'block';
            muteBtn.setAttribute('aria-label', 'Unmute video');
        } else {
            volumeIcon.style.display = 'block';
            muteIcon.style.display = 'none';
            muteBtn.setAttribute('aria-label', 'Mute video');
        }
    }

    // Progress bar update
    video.addEventListener('timeupdate', () => {
        const progress = (video.currentTime / video.duration) * 100;
        progressBar.style.width = progress + '%';
        videoTime.textContent = formatTime(video.currentTime) + ' / ' + formatTime(video.duration);
    });

    // Click on progress bar
    const videoProgress = document.querySelector('.video-progress');
    if (videoProgress) {
        videoProgress.addEventListener('click', (e) => {
            const rect = videoProgress.getBoundingClientRect();
            const pos = (e.clientX - rect.left) / rect.width;
            video.currentTime = pos * video.duration;
        });
    }

    function formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    }

    // Handle video end
    video.addEventListener('ended', () => {
        videoOverlay.classList.remove('hidden');
        updatePlayPauseButton(false);
        isAutoPlaying = false;
    });

    // Store references
    window.videoAPI = {
        play: () => video.play(),
        pause: () => video.pause(),
        toggle: togglePlayPause
    };
}

/**
 * MOUSE EVENTS - Project Card Hover Effects
 */
function initProjectCards() {
    const projectCards = document.querySelectorAll('.project-card');

    // Project data for modal
    const projectData = {
        1: {
            title: 'E-Commerce Platform',
            icon: '🎨',
            description: 'A full-stack online shopping experience with real-time inventory management, secure payment processing, and seamless user experience across all devices.',
            tags: ['React', 'Node.js', 'MongoDB'],
            timeline: '3 months',
            role: 'Full Stack Developer',
            features: [
                'Real-time inventory tracking',
                'Secure payment gateway integration',
                'User authentication & authorization',
                'Order management system',
                'Admin dashboard for analytics'
            ]
        },
        2: {
            title: 'Task Management App',
            icon: '📱',
            description: 'Drag-and-drop task organization with team collaboration features, real-time updates, and customizable workflows for agile teams.',
            tags: ['Vue.js', 'Firebase', 'PWA'],
            timeline: '2 months',
            role: 'Frontend Developer',
            features: [
                'Drag-and-drop task organization',
                'Real-time team collaboration',
                'Push notifications',
                'Offline support (PWA)',
                'Customizable workflows'
            ]
        },
        3: {
            title: 'Analytics Dashboard',
            icon: '📊',
            description: 'Real-time data visualization with interactive charts, customizable reports, and AI-powered insights for business decision making.',
            tags: ['D3.js', 'Python', 'AWS'],
            timeline: '4 months',
            role: 'Full Stack Developer',
            features: [
                'Interactive data visualization',
                'Real-time data streaming',
                'Custom report generation',
                'AI-powered insights',
                'Multi-source data integration'
            ]
        },
        4: {
            title: 'Browser Game Engine',
            icon: '🎮',
            description: '2D game engine with physics simulation, multiplayer support, and cross-browser compatibility for browser-based gaming.',
            tags: ['Canvas', 'WebGL', 'WebSocket'],
            timeline: '6 months',
            role: 'Lead Developer',
            features: [
                'Physics simulation engine',
                'Multiplayer support via WebSocket',
                'Sprite animation system',
                'Collision detection',
                'Cross-browser compatibility'
            ]
        },
        5: {
            title: 'AI Chat Interface',
            icon: '🤖',
            description: 'Conversational AI with context awareness, voice input/output, and integration with multiple AI providers for smart assistance.',
            tags: ['OpenAI', 'WebSpeech', 'TypeScript'],
            timeline: '2 months',
            role: 'Frontend Developer',
            features: [
                'Natural language processing',
                'Voice input and output',
                'Context-aware conversations',
                'Multiple AI provider support',
                'Conversation history & export'
            ]
        },
        6: {
            title: 'Social Media Dashboard',
            icon: '🌐',
            description: 'Cross-platform social media management and analytics with scheduling, monitoring, and performance tracking across multiple networks.',
            tags: ['Next.js', 'GraphQL', 'PostgreSQL'],
            timeline: '5 months',
            role: 'Full Stack Developer',
            features: [
                'Multi-platform management',
                'Post scheduling & automation',
                'Analytics & performance tracking',
                'Team collaboration features',
                'Engagement monitoring'
            ]
        }
    };

    // Modal elements
    const modal = document.getElementById('project-modal');
    const modalOverlay = document.querySelector('.project-modal-overlay');
    const modalClose = document.querySelector('.project-modal-close');

    projectCards.forEach(card => {
        // Mouse enter - expand card
        card.addEventListener('mouseenter', () => {
            card.style.zIndex = '10';
        });

        // Mouse leave - reset card
        card.addEventListener('mouseleave', () => {
            card.style.zIndex = '1';
        });

        // Click - show project details modal
        card.addEventListener('click', () => {
            const projectId = card.dataset.project;
            openProjectModal(projectId, projectData);
        });

        // Mouse move for parallax effect within card
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            const rotateX = (y - centerY) / 20;
            const rotateY = (centerX - x) / 20;

            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-10px) scale(1.02)`;
        });

        // Reset on mouseleave
        card.addEventListener('mouseleave', () => {
            card.style.transform = '';
        });
    });

    // Modal functions
    function openProjectModal(projectId, data) {
        const project = data[projectId];
        if (!project) return;

        // Populate modal content
        document.getElementById('modal-icon').textContent = project.icon;
        document.getElementById('modal-title').textContent = project.title;
        document.getElementById('modal-description').textContent = project.description;
        document.getElementById('modal-timeline').textContent = project.timeline;
        document.getElementById('modal-role').textContent = project.role;

        // Populate tags
        const tagsContainer = document.getElementById('modal-tags');
        tagsContainer.innerHTML = project.tags.map(tag => `<span>${tag}</span>`).join('');

        // Populate features
        const featuresList = document.getElementById('modal-features');
        featuresList.innerHTML = project.features.map(feature => `<li>${feature}</li>`).join('');

        // Show modal
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function closeProjectModal() {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }

    // Modal event listeners
    if (modalOverlay) {
        modalOverlay.addEventListener('click', closeProjectModal);
    }

    if (modalClose) {
        modalClose.addEventListener('click', closeProjectModal);
    }

    // Close on ESC key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('active')) {
            closeProjectModal();
        }
    });

    // Store references
    window.projectModalAPI = { openProjectModal, closeProjectModal };
}

/**
 * INTERSECTION OBSERVER - Skills Animation
 */
function initSkillsAnimation() {
    const skillItems = document.querySelectorAll('.skill-item');
    const skillsSection = document.querySelector('#skills');

    if (!skillsSection) return;

    let skillsAnimated = false;

    const skillsObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !skillsAnimated) {
                skillsAnimated = true;
                animateSkills();
            }
        });
    }, {
        threshold: 0.3
    });

    skillsObserver.observe(skillsSection);

    function animateSkills() {
        skillItems.forEach((item, index) => {
            const skillPercent = item.dataset.skill;
            const progressBar = item.querySelector('.skill-progress');
            const percentDisplay = item.querySelector('.skill-percent');

            // Animate with delay
            setTimeout(() => {
                progressBar.style.width = skillPercent + '%';

                // Animate percentage counter
                let currentPercent = 0;
                const increment = skillPercent / 30;
                const counter = setInterval(() => {
                    currentPercent += increment;
                    if (currentPercent >= skillPercent) {
                        currentPercent = skillPercent;
                        clearInterval(counter);
                    }
                    percentDisplay.textContent = Math.round(currentPercent) + '%';
                }, 30);

            }, index * 100);
        });
    }
}

/**
 * FORM EVENTS - Contact Form
 */
function initContactForm() {
    const form = document.getElementById('contact-form');

    if (!form) return;

    // Form submission
    form.addEventListener('submit', (e) => {
        e.preventDefault();

        // Get form data
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());

        // Validate form
        if (validateForm(data)) {
            // Simulate form submission
            const submitBtn = form.querySelector('.submit-btn');
            const originalText = submitBtn.innerHTML;

            submitBtn.innerHTML = '<span>Sending...</span>';
            submitBtn.disabled = true;

            setTimeout(() => {
                submitBtn.innerHTML = '<span>✓ Message Sent!</span>';
                submitBtn.style.background = 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)';

                // Reset form
                setTimeout(() => {
                    form.reset();
                    submitBtn.innerHTML = originalText;
                    submitBtn.style.background = '';
                    submitBtn.disabled = false;
                }, 2000);
            }, 1500);
        }
    });

    // Input focus effects
    const inputs = form.querySelectorAll('input, select, textarea');
    inputs.forEach(input => {
        input.addEventListener('focus', () => {
            input.parentElement.classList.add('focused');
        });

        input.addEventListener('blur', () => {
            input.parentElement.classList.remove('focused');

            // Validate on blur
            if (input.required && !input.value) {
                showInputError(input, 'This field is required');
            } else {
                clearInputError(input);
            }
        });

        // Real-time validation
        input.addEventListener('input', () => {
            if (input.required && input.value) {
                clearInputError(input);
            }
        });
    });

    function validateForm(data) {
        let isValid = true;

        if (!data.name || data.name.trim().length < 2) {
            showInputError(form.querySelector('#name'), 'Please enter a valid name');
            isValid = false;
        }

        if (!data.email || !isValidEmail(data.email)) {
            showInputError(form.querySelector('#email'), 'Please enter a valid email');
            isValid = false;
        }

        if (!data.subject) {
            showInputError(form.querySelector('#subject'), 'Please select a subject');
            isValid = false;
        }

        if (!data.message || data.message.trim().length < 10) {
            showInputError(form.querySelector('#message'), 'Message must be at least 10 characters');
            isValid = false;
        }

        return isValid;
    }

    function isValidEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    }

    function showInputError(input, message) {
        const formGroup = input.closest('.form-group');
        formGroup.classList.add('has-error');

        // Remove existing error
        const existingError = formGroup.querySelector('.error-message');
        if (existingError) existingError.remove();

        // Add new error
        const error = document.createElement('span');
        error.className = 'error-message';
        error.textContent = message;
        error.style.cssText = 'color: #e74c3c; font-size: 0.85rem; margin-top: 0.25rem; display: block;';
        formGroup.appendChild(error);

        input.style.borderColor = '#e74c3c';
    }

    function clearInputError(input) {
        const formGroup = input.closest('.form-group');
        formGroup.classList.remove('has-error');
        input.style.borderColor = '';
        const error = formGroup.querySelector('.error-message');
        if (error) error.remove();
    }
}

/**
 * SCROLL ANIMATIONS - Reveal on Scroll
 */
function initScrollAnimations() {
    const animatedElements = document.querySelectorAll(
        '.content-block > *:not(h2), .stat, .project-card, .skill-category'
    );

    animatedElements.forEach(el => {
        el.classList.add('reveal-hidden');
    });

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('reveal-visible');
                entry.target.classList.remove('reveal-hidden');
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });

    animatedElements.forEach(el => {
        revealObserver.observe(el);
    });

    // Add CSS for reveal animations
    const style = document.createElement('style');
    style.textContent = `
        .reveal-hidden {
            opacity: 0;
            transform: translateY(30px);
            transition: opacity 0.6s ease, transform 0.6s ease;
        }

        .reveal-visible {
            opacity: 1;
            transform: translateY(0);
        }

        .stat:nth-child(2) { transition-delay: 0.1s; }
        .stat:nth-child(3) { transition-delay: 0.2s; }

        .project-card:nth-child(2) { transition-delay: 0.1s; }
        .project-card:nth-child(3) { transition-delay: 0.2s; }
        .project-card:nth-child(4) { transition-delay: 0.3s; }
        .project-card:nth-child(5) { transition-delay: 0.4s; }
        .project-card:nth-child(6) { transition-delay: 0.5s; }

        .skill-category:nth-child(2) { transition-delay: 0.15s; }
        .skill-category:nth-child(3) { transition-delay: 0.3s; }
    `;
    document.head.appendChild(style);
}

/**
 
 * WINDOW EVENTS - Responsive Adjustments

 */
window.addEventListener('resize', () => {
    // Close sidebar on resize to desktop
    const sidebar = document.querySelector('.sidebar');
    if (sidebar && window.innerWidth > 768 && sidebar.classList.contains('open') && window.sidebarAPI) {
        window.sidebarAPI.closeSidebar();
    }

    // Recalculate parallax
    const heroBg = document.querySelector('.hero-bg');
    if (heroBg) {
        heroBg.style.transition = 'transform 0.1s ease-out';
        setTimeout(() => {
            heroBg.style.transition = '';
        }, 100);
    }
});

// Active navigation highlight
window.addEventListener('scroll', () => {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.sidebar-nav a');

    let current = '';

    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.clientHeight;

        if (window.scrollY >= sectionTop - 200) {
            current = section.getAttribute('id');
        }
    });

    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === '#' + current) {
            link.classList.add('active');
        }
    });
});

// Add active styles
const activeStyle = document.createElement('style');
activeStyle.textContent = `
    .sidebar-nav a.active {
        background: rgba(255, 122, 89, 0.3);
        color: #ff7a59 !important;
    }
`;
document.head.appendChild(activeStyle);

console.log('Event-Driven Portfolio Website initialized!');
console.log('Events registered: Scroll, Click, Keyboard, Mouse, IntersectionObserver, Window resize');
