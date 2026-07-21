// NxtQR – Premium Authentication Controller & Particle Canvas

// Design Colors for Canvas Nodes
const particlesColor = 'rgba(99, 102, 241, 0.25)';
const lineConnectionsColor = 'rgba(99, 102, 241, 0.08)';

/* Holographic Canvas Particle System */
function initParticlesCanvas() {
    const canvas = document.getElementById('particles-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    
    // Set Canvas scale
    const resizeCanvas = () => {
        const parent = canvas.parentElement;
        canvas.width = parent.clientWidth;
        canvas.height = parent.clientHeight;
    };
    
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Particles State Store
    const numParticles = 45;
    const particles = [];
    
    for (let i = 0; i < numParticles; i++) {
        particles.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            vx: (Math.random() - 0.5) * 0.5,
            vy: (Math.random() - 0.5) * 0.5,
            radius: Math.random() * 2 + 1.5
        });
    }

    // Connect node dots within proximity
    const drawConnections = () => {
        for (let i = 0; i < numParticles; i++) {
            for (let j = i + 1; j < numParticles; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance < 110) {
                    ctx.strokeStyle = lineConnectionsColor;
                    ctx.lineWidth = 1;
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.stroke();
                }
            }
        }
    };

    // Render loop
    const animate = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Update & Draw particles
        ctx.fillStyle = particlesColor;
        for (let i = 0; i < numParticles; i++) {
            const p = particles[i];
            
            p.x += p.vx;
            p.y += p.vy;
            
            // Wall collisions
            if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
            if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
            
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
            ctx.fill();
        }
        
        drawConnections();
        requestAnimationFrame(animate);
    };
    
    animate();
}

/* Password View Visibility Toggle */
function initPasswordToggle() {
    const passwordInput = document.getElementById('auth-password');
    const toggleBtn = document.getElementById('password-toggle');
    if (!passwordInput || !toggleBtn) return;
    
    toggleBtn.addEventListener('click', () => {
        const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
        passwordInput.setAttribute('type', type);
        
        // Swap Lucide Eye Icons
        const showIcon = toggleBtn.querySelector('.eye-show');
        const hideIcon = toggleBtn.querySelector('.eye-hide');
        if (showIcon && hideIcon) {
            showIcon.classList.toggle('hide');
            hideIcon.classList.toggle('hide');
        }
    });
}

/* Toast Notifications Container Helper */
function showToastNotification(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    const icons = {
        success: 'check-circle',
        info: 'info',
        warning: 'alert-triangle',
        danger: 'alert-circle'
    };
    const icon = icons[type] || 'info';

    toast.innerHTML = `
        <i data-lucide="${icon}"></i>
        <span>${message}</span>
    `;
    
    container.appendChild(toast);
    lucide.createIcons(); // Render vectors

    setTimeout(() => {
        toast.classList.add('removing');
        toast.addEventListener('animationend', () => {
            toast.remove();
        });
    }, 3000);
}

/* Mode toggling state */
let authMode = 'login'; // 'login' or 'signup'

function initAuthModeToggle() {
    const footerText = document.getElementById('auth-toggle-text');
    
    if (!footerText) return;

    // Use event delegation because the link is recreated dynamically
    footerText.addEventListener('click', (e) => {
        if (e.target && e.target.id === 'auth-toggle-link') {
            e.preventDefault();
            toggleAuthMode();
        }
    });
}

function toggleAuthMode() {
    const welcomeTitle = document.getElementById('auth-welcome-title');
    const welcomeDesc = document.getElementById('auth-welcome-desc');
    const nameGroup = document.getElementById('name-group');
    const confirmPasswordGroup = document.getElementById('confirm-password-group');
    const actionsRow = document.getElementById('form-actions-row');
    const submitText = document.getElementById('btn-submit-text');
    const footerText = document.getElementById('auth-toggle-text');
    const errorBanner = document.getElementById('form-error-banner');

    if (errorBanner) errorBanner.classList.add('hide');

    if (authMode === 'login') {
        authMode = 'signup';
        if (welcomeTitle) welcomeTitle.textContent = 'Create Account 🚀';
        if (welcomeDesc) welcomeDesc.textContent = 'Start managing your QR ecosystem.';
        if (nameGroup) nameGroup.classList.remove('hide');
        if (confirmPasswordGroup) confirmPasswordGroup.classList.remove('hide');
        if (actionsRow) actionsRow.classList.add('hide');
        if (submitText) submitText.textContent = 'Sign Up';
        if (footerText) {
            footerText.innerHTML = 'Already have an account? <a href="#" id="auth-toggle-link">Sign In</a>';
        }
    } else {
        authMode = 'login';
        if (welcomeTitle) welcomeTitle.textContent = 'Welcome Back 👋';
        if (welcomeDesc) welcomeDesc.textContent = 'Sign in to continue managing your QR ecosystem.';
        if (nameGroup) nameGroup.classList.add('hide');
        if (confirmPasswordGroup) confirmPasswordGroup.classList.add('hide');
        if (actionsRow) actionsRow.classList.remove('hide');
        if (submitText) submitText.textContent = 'Sign In';
        if (footerText) {
            footerText.innerHTML = "Don't have an account? <a href=\"#\" id=\"auth-toggle-link\">Create Account</a>";
        }
    }
    
    // Refresh lucide icons for newly inserted toggle links
    lucide.createIcons();
}

/* Form Sign In/Up Submission Validation & Redirection */
function initAuthSubmission() {
    const form = document.getElementById('login-form');
    const nameInput = document.getElementById('auth-name');
    const emailInput = document.getElementById('auth-email');
    const passwordInput = document.getElementById('auth-password');
    const confirmPassInput = document.getElementById('auth-confirm-password');
    const errorBanner = document.getElementById('form-error-banner');
    const errorText = document.getElementById('form-error-text');
    const submitBtn = document.getElementById('btn-sign-in');

    if (!form || !emailInput || !passwordInput || !submitBtn) return;

    // Seed default user if not exists
    let registeredUsers = JSON.parse(localStorage.getItem('nxtqr-users')) || [];
    if (!registeredUsers.find(u => u.email === 'pbs@nxtqr.com')) {
        registeredUsers.push({
            name: 'PATIL BHAGATH SAI',
            email: 'pbs@nxtqr.com',
            password: 'password123'
        });
        localStorage.setItem('nxtqr-users', JSON.stringify(registeredUsers));
    }

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        // Reset styles
        if (nameInput) nameInput.classList.remove('invalid-field');
        emailInput.classList.remove('invalid-field');
        passwordInput.classList.remove('invalid-field');
        if (confirmPassInput) confirmPassInput.classList.remove('invalid-field');
        if (errorBanner) errorBanner.classList.add('hide');

        const email = emailInput.value.trim();
        const password = passwordInput.value;
        
        let isValid = true;
        let errorMessage = '';

        // Registration mode validation
        if (authMode === 'signup') {
            const name = nameInput ? nameInput.value.trim() : '';
            const confirmPass = confirmPassInput ? confirmPassInput.value : '';

            if (!name) {
                if (nameInput) nameInput.classList.add('invalid-field');
                isValid = false;
                errorMessage = 'Full Name cannot be left blank.';
            }

            if (!email) {
                emailInput.classList.add('invalid-field');
                isValid = false;
                if (!errorMessage) errorMessage = 'Email address cannot be left blank.';
            } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                emailInput.classList.add('invalid-field');
                isValid = false;
                if (!errorMessage) errorMessage = 'Please enter a valid email address.';
            }

            if (!password) {
                passwordInput.classList.add('invalid-field');
                isValid = false;
                if (!errorMessage) errorMessage = 'Password cannot be left blank.';
            } else if (password.length < 6) {
                passwordInput.classList.add('invalid-field');
                isValid = false;
                if (!errorMessage) errorMessage = 'Password must be at least 6 characters.';
            }

            if (password !== confirmPass) {
                if (confirmPassInput) confirmPassInput.classList.add('invalid-field');
                isValid = false;
                if (!errorMessage) errorMessage = 'Passwords do not match.';
            }

            if (!isValid) {
                if (errorBanner && errorText) {
                    errorText.textContent = errorMessage;
                    errorBanner.classList.remove('hide');
                }
                showToastNotification(errorMessage, 'danger');
                return;
            }

            // Check if user already exists
            registeredUsers = JSON.parse(localStorage.getItem('nxtqr-users')) || [];
            if (registeredUsers.find(u => u.email.toLowerCase() === email.toLowerCase())) {
                emailInput.classList.add('invalid-field');
                errorMessage = 'An account with this email already exists.';
                if (errorBanner && errorText) {
                    errorText.textContent = errorMessage;
                    errorBanner.classList.remove('hide');
                }
                showToastNotification(errorMessage, 'danger');
                return;
            }

            // Save user
            registeredUsers.push({ name, email, password });
            localStorage.setItem('nxtqr-users', JSON.stringify(registeredUsers));

            // Visual loading sequence simulation
            const btnText = submitBtn.querySelector('.btn-text');
            const btnLoader = submitBtn.querySelector('.btn-loader');
            if (btnText && btnLoader) {
                btnText.classList.add('hide');
                btnLoader.classList.remove('hide');
                submitBtn.setAttribute('disabled', 'true');
            }

            setTimeout(() => {
                showToastNotification('Account created successfully! Switching to Login...', 'success');
                setTimeout(() => {
                    // Reset loaders
                    if (btnText && btnLoader) {
                        btnText.classList.remove('hide');
                        btnLoader.classList.add('hide');
                        submitBtn.removeAttribute('disabled');
                    }
                    toggleAuthMode(); // switch back to login
                    emailInput.value = email;
                    passwordInput.value = '';
                    if (nameInput) nameInput.value = '';
                    if (confirmPassInput) confirmPassInput.value = '';
                }, 1000);
            }, 1200);

        } else {
            // Login mode validation
            if (!email) {
                emailInput.classList.add('invalid-field');
                isValid = false;
                errorMessage = 'Email address cannot be left blank.';
            } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                emailInput.classList.add('invalid-field');
                isValid = false;
                errorMessage = 'Please enter a valid email address.';
            }

            if (!password) {
                passwordInput.classList.add('invalid-field');
                isValid = false;
                if (!errorMessage) errorMessage = 'Password cannot be left blank.';
            }

            if (!isValid) {
                if (errorBanner && errorText) {
                    errorText.textContent = errorMessage;
                    errorBanner.classList.remove('hide');
                }
                showToastNotification(errorMessage, 'danger');
                return;
            }

            // Authenticate
            registeredUsers = JSON.parse(localStorage.getItem('nxtqr-users')) || [];
            const user = registeredUsers.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);

            if (!user) {
                emailInput.classList.add('invalid-field');
                passwordInput.classList.add('invalid-field');
                errorMessage = 'Please check your email and password credentials.';
                if (errorBanner && errorText) {
                    errorText.textContent = errorMessage;
                    errorBanner.classList.remove('hide');
                }
                showToastNotification(errorMessage, 'danger');
                return;
            }

            // Success loading sequence
            const btnText = submitBtn.querySelector('.btn-text');
            const btnLoader = submitBtn.querySelector('.btn-loader');
            if (btnText && btnLoader) {
                btnText.classList.add('hide');
                btnLoader.classList.remove('hide');
                submitBtn.setAttribute('disabled', 'true');
            }

            setTimeout(() => {
                showToastNotification(`Welcome back, ${user.name}! Directing to dashboard...`, 'success');
                // Store active session
                localStorage.setItem('nxtqr-session', JSON.stringify({
                    email: user.email,
                    name: user.name,
                    role: user.email === 'pbs@nxtqr.com' ? 'Super Admin' : 'Registered User'
                }));
                
                setTimeout(() => {
                    window.location.href = 'index.html';
                }, 1000);
            }, 1200);
        }
    });
}

/* Light / Dark Theme Toggle Controls */
function initThemeToggle() {
    const btn = document.getElementById('login-theme-btn');
    if (!btn) return;

    const savedTheme = localStorage.getItem('nxtqr-theme');
    if (savedTheme === 'light') {
        document.body.setAttribute('data-theme', 'light');
        btn.querySelector('.dark-icon').classList.add('hide');
        btn.querySelector('.light-icon').classList.remove('hide');
    }

    btn.addEventListener('click', () => {
        const body = document.body;
        const isDark = body.getAttribute('data-theme') !== 'light';
        
        if (isDark) {
            body.setAttribute('data-theme', 'light');
            localStorage.setItem('nxtqr-theme', 'light');
            btn.querySelector('.dark-icon').classList.add('hide');
            btn.querySelector('.light-icon').classList.remove('hide');
            showToastNotification('Switched to clean Light theme context', 'info');
        } else {
            body.removeAttribute('data-theme');
            localStorage.removeItem('nxtqr-theme');
            btn.querySelector('.light-icon').classList.add('hide');
            btn.querySelector('.dark-icon').classList.remove('hide');
            showToastNotification('Switched to premium Dark neon context', 'info');
        }
    });
}

// Global initialization
document.addEventListener('DOMContentLoaded', () => {
    lucide.createIcons();
    initParticlesCanvas();
    initPasswordToggle();
    initAuthModeToggle();
    initAuthSubmission();
    initThemeToggle();
});
