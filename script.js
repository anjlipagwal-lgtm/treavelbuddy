document.addEventListener('DOMContentLoaded', () => {
    // 1. Mobile Menu Toggle
    const mobileMenu = document.getElementById('mobile-menu');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');

    mobileMenu.addEventListener('click', () => {
        mobileMenu.classList.toggle('active');
        navMenu.classList.toggle('active');
    });

    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            mobileMenu.classList.remove('active');
            navMenu.classList.remove('active');
        });
    });

    // 2. Sticky Header & Back to Top Button
    const header = document.getElementById('header');
    const backToTopBtn = document.getElementById('back-to-top');

    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }

        if (window.scrollY > 300) {
            backToTopBtn.classList.add('show');
        } else {
            backToTopBtn.classList.remove('show');
        }
    });

    // Back to top click
    backToTopBtn.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });

    // 3. Active Nav Link on Scroll
    const sections = document.querySelectorAll('section[id]');

    function scrollActive() {
        const scrollY = window.pageYOffset;

        sections.forEach(current => {
            const sectionHeight = current.offsetHeight;
            const sectionTop = current.offsetTop - 100;
            const sectionId = current.getAttribute('id');
            const navLink = document.querySelector(`.nav-link[href*="${sectionId}"]`);

            if (navLink) {
                if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
                    navLink.classList.add('active');
                } else {
                    navLink.classList.remove('active');
                }
            }
        });
    }

    window.addEventListener('scroll', scrollActive);

    // 4. Scroll Animations (Fade In)
    const fadeElements = document.querySelectorAll('.dest-card, .tip-card, .gallery-item, .about-content, .contact-wrapper');

    fadeElements.forEach(el => {
        el.classList.add('fade-in-scroll');
    });

    const checkFade = () => {
        const triggerBottom = window.innerHeight * 0.85;

        fadeElements.forEach(el => {
            const elTop = el.getBoundingClientRect().top;

            if (elTop < triggerBottom) {
                el.classList.add('visible');
            }
        });
    };

    window.addEventListener('scroll', checkFade);
    checkFade(); // Trigger on load

    // 5. Gallery Filter
    const filterBtns = document.querySelectorAll('.filter-btn');
    const galleryItems = document.querySelectorAll('.gallery-item');

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active class from all
            filterBtns.forEach(b => b.classList.remove('active'));
            // Add active class
            btn.classList.add('active');

            const filterValue = btn.getAttribute('data-filter');

            galleryItems.forEach(item => {
                const category = item.getAttribute('data-category');

                if (filterValue === 'all' || filterValue === category) {
                    item.classList.remove('hide');
                    // Add animation effect
                    item.style.animation = 'fadeInDown 0.5s ease forwards';
                } else {
                    item.classList.add('hide');
                }
            });
        });
    });

    // 6. Lightbox for Gallery
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const closeLightbox = document.querySelector('.close-lightbox');
    const galleryImages = document.querySelectorAll('.gallery-img');

    galleryImages.forEach(img => {
        img.addEventListener('click', () => {
            lightbox.classList.add('active');
            lightboxImg.src = img.src;
        });
    });

    closeLightbox.addEventListener('click', () => {
        lightbox.classList.remove('active');
    });

    lightbox.addEventListener('click', (e) => {
        if (e.target !== lightboxImg) {
            lightbox.classList.remove('active');
        }
    });

    // 7. Contact Form Validation
    const form = document.getElementById('contact-form');
    const formMessage = document.getElementById('form-message');

    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();

            const name = document.getElementById('name').value.trim();
            const email = document.getElementById('email').value.trim();
            const message = document.getElementById('message').value.trim();

            if (name === '' || email === '' || message === '') {
                formMessage.textContent = 'Please fill out all fields.';
                formMessage.className = 'form-message form-error';
                return;
            }

            // Allow basic email validation using built-in HTML5 but we can verify it
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email)) {
                formMessage.textContent = 'Please enter a valid email address.';
                formMessage.className = 'form-message form-error';
                return;
            }

            // Simulate form submission
            setTimeout(() => {
                formMessage.textContent = `Thank you, ${name}! Your message has been sent.`;
                formMessage.className = 'form-message form-success';
                form.reset();

                // Clear message after 4 seconds
                setTimeout(() => {
                    formMessage.textContent = '';
                }, 4000);
            }, 1000);
        });
    }

    // =========================================================================
    // 8. AUTH SYSTEM + CHATBASE IDENTITY VERIFICATION
    // =========================================================================

    const authOverlay = document.getElementById('authOverlay');
    const authModal = document.getElementById('authModal');
    const authClose = document.getElementById('authClose');
    const authTabs = document.querySelectorAll('.auth-tab');
    const loginForm = document.getElementById('loginForm');
    const signupForm = document.getElementById('signupForm');
    const loginMessage = document.getElementById('loginMessage');
    const signupMessage = document.getElementById('signupMessage');
    const navSignInBtn = document.getElementById('navSignInBtn');
    const userProfileBadge = document.getElementById('userProfileBadge');
    const userAvatar = document.getElementById('userAvatar');
    const userDisplayName = document.getElementById('userDisplayName');
    const logoutBtn = document.getElementById('logoutBtn');

    // --- Helper: Generate a unique user ID ---
    function generateUserId() {
        return 'user_' + Date.now() + '_' + Math.random().toString(36).substring(2, 9);
    }

    // --- Helper: Create initials from name ---
    function getInitials(name) {
        return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
    }

    // --- Helper: Base64 URL encode ---
    function base64UrlEncode(str) {
        return btoa(str).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    }

    // --- CLIENT-SIDE JWT GENERATION (DEMO ONLY) ---
    // ⚠️ In PRODUCTION, this token MUST be generated on your SERVER using:
    //    const jwt = require('jsonwebtoken');
    //    const token = jwt.sign({ user_id, email, ... }, process.env.CHATBOT_IDENTITY_SECRET, { expiresIn: '1h' });
    //    Then send this token to the client.
    function generateIdentityToken(user) {
        const header = {
            alg: 'HS256',
            typ: 'JWT'
        };

        const payload = {
            user_id: user.id,
            email: user.email,
            name: user.name,
            iat: Math.floor(Date.now() / 1000),
            exp: Math.floor(Date.now() / 1000) + 3600 // 1 hour expiry
        };

        const encodedHeader = base64UrlEncode(JSON.stringify(header));
        const encodedPayload = base64UrlEncode(JSON.stringify(payload));

        // ⚠️ Client-side: We cannot sign with the real secret.
        // In production, this entire token comes from your server.
        const signature = base64UrlEncode('demo_signature_replace_with_server_signed_jwt');

        return `${encodedHeader}.${encodedPayload}.${signature}`;
    }

    // --- CHATBASE IDENTITY: Identify user with Chatbase ---
    function identifyUserWithChatbase(user) {
        const token = generateIdentityToken(user);

        // Pass the identity token to Chatbase
        if (window.chatbase) {
            window.chatbase('identify', { token });
            console.log('[TravelBloom] ✅ User identified with Chatbase:', user.email);
        } else {
            console.warn('[TravelBloom] ⚠️ Chatbase not loaded yet. Identity will be set when available.');
            // Retry after Chatbase loads
            const retryInterval = setInterval(() => {
                if (window.chatbase) {
                    window.chatbase('identify', { token });
                    console.log('[TravelBloom] ✅ User identified with Chatbase (retry):', user.email);
                    clearInterval(retryInterval);
                }
            }, 1000);

            // Stop retrying after 15 seconds
            setTimeout(() => clearInterval(retryInterval), 15000);
        }
    }

    // --- Open/Close Auth Modal ---
    function openAuthModal() {
        authOverlay.classList.add('active');
        authModal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function closeAuthModal() {
        authOverlay.classList.remove('active');
        authModal.classList.remove('active');
        document.body.style.overflow = '';
        // Clear messages
        if (loginMessage) loginMessage.textContent = '';
        if (signupMessage) signupMessage.textContent = '';
        loginMessage?.classList.remove('success', 'error');
        signupMessage?.classList.remove('success', 'error');
    }

    navSignInBtn.addEventListener('click', openAuthModal);
    authClose.addEventListener('click', closeAuthModal);
    authOverlay.addEventListener('click', closeAuthModal);

    // --- Tab Switching ---
    authTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            authTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');

            const targetTab = tab.getAttribute('data-tab');
            if (targetTab === 'login') {
                loginForm.style.display = 'block';
                signupForm.style.display = 'none';
            } else {
                loginForm.style.display = 'none';
                signupForm.style.display = 'block';
            }
        });
    });

    // --- Update UI for logged-in user ---
    function showLoggedInState(user) {
        navSignInBtn.style.display = 'none';
        userProfileBadge.style.display = 'flex';
        userAvatar.textContent = getInitials(user.name);
        userDisplayName.textContent = user.name.split(' ')[0]; // Show first name
    }

    // --- Update UI for logged-out state ---
    function showLoggedOutState() {
        navSignInBtn.style.display = 'inline-flex';
        userProfileBadge.style.display = 'none';
        userAvatar.textContent = '';
        userDisplayName.textContent = '';
    }

    // --- SIGN UP ---
    signupForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const name = document.getElementById('signupName').value.trim();
        const email = document.getElementById('signupEmail').value.trim();
        const password = document.getElementById('signupPassword').value;

        // Validation
        if (!name || !email || !password) {
            signupMessage.textContent = 'Please fill in all fields.';
            signupMessage.className = 'auth-message error';
            return;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            signupMessage.textContent = 'Please enter a valid email.';
            signupMessage.className = 'auth-message error';
            return;
        }

        if (password.length < 6) {
            signupMessage.textContent = 'Password must be at least 6 characters.';
            signupMessage.className = 'auth-message error';
            return;
        }

        // Check if user already exists
        const existingUsers = JSON.parse(localStorage.getItem('tb_users') || '[]');
        if (existingUsers.find(u => u.email === email)) {
            signupMessage.textContent = 'An account with this email already exists.';
            signupMessage.className = 'auth-message error';
            return;
        }

        // Create new user
        const newUser = {
            id: generateUserId(),
            name: name,
            email: email,
            password: password, // ⚠️ Demo only – never store plaintext passwords in production!
            createdAt: new Date().toISOString()
        };

        existingUsers.push(newUser);
        localStorage.setItem('tb_users', JSON.stringify(existingUsers));
        localStorage.setItem('tb_currentUser', JSON.stringify(newUser));

        // Show success
        signupMessage.textContent = '✅ Account created! Welcome to TravelBloom!';
        signupMessage.className = 'auth-message success';

        // Update UI & identify with Chatbase
        showLoggedInState(newUser);
        identifyUserWithChatbase(newUser);

        // Close modal after short delay
        setTimeout(() => {
            closeAuthModal();
            signupForm.reset();
        }, 1500);
    });

    // --- SIGN IN ---
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const email = document.getElementById('loginEmail').value.trim();
        const password = document.getElementById('loginPassword').value;

        if (!email || !password) {
            loginMessage.textContent = 'Please fill in all fields.';
            loginMessage.className = 'auth-message error';
            return;
        }

        // Find user
        const users = JSON.parse(localStorage.getItem('tb_users') || '[]');
        const user = users.find(u => u.email === email && u.password === password);

        if (!user) {
            loginMessage.textContent = 'Invalid email or password. Try again.';
            loginMessage.className = 'auth-message error';
            authModal.style.animation = 'authShake 0.4s ease';
            setTimeout(() => { authModal.style.animation = ''; }, 400);
            return;
        }

        // Save session
        localStorage.setItem('tb_currentUser', JSON.stringify(user));

        // Show success
        loginMessage.textContent = `✅ Welcome back, ${user.name.split(' ')[0]}!`;
        loginMessage.className = 'auth-message success';

        // Update UI & identify with Chatbase
        showLoggedInState(user);
        identifyUserWithChatbase(user);

        // Close modal after short delay
        setTimeout(() => {
            closeAuthModal();
            loginForm.reset();
        }, 1500);
    });

    // --- LOGOUT ---
    logoutBtn.addEventListener('click', () => {
        localStorage.removeItem('tb_currentUser');
        showLoggedOutState();

        // Reset Chatbase identity (optional)
        if (window.chatbase) {
            window.chatbase('identify', { token: null });
            console.log('[TravelBloom] 🔓 User signed out – Chatbase identity cleared.');
        }
    });

    // --- RESTORE SESSION ON PAGE LOAD ---
    const savedUser = JSON.parse(localStorage.getItem('tb_currentUser'));
    if (savedUser) {
        showLoggedInState(savedUser);
        // Re-identify with Chatbase on page load
        identifyUserWithChatbase(savedUser);
    }
});

