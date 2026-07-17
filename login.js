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

/* Form Sign In Submission Validation & Redirection */
function initAuthSubmission() {
    const form = document.getElementById('login-form');
    const emailInput = document.getElementById('auth-email');
    const passwordInput = document.getElementById('auth-password');
    const errorBanner = document.getElementById('form-error-banner');
    const errorText = document.getElementById('form-error-text');
    const submitBtn = document.getElementById('btn-sign-in');

    if (!form || !emailInput || !passwordInput || !submitBtn) return;

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        // Reset Error bounds
        emailInput.classList.remove('invalid-field');
        passwordInput.classList.remove('invalid-field');
        if (errorBanner) errorBanner.classList.add('hide');

        const email = emailInput.value.trim();
        const password = passwordInput.value;
        
        let isValid = true;
        let errorMessage = '';

        // Form Validation Rules
        if (!email) {
            emailInput.classList.add('invalid-field');
            isValid = false;
            errorMessage = 'Email address field cannot be left blank.';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            emailInput.classList.add('invalid-field');
            isValid = false;
            errorMessage = 'Please input a valid email address format.';
        }

        if (!password) {
            passwordInput.classList.add('invalid-field');
            isValid = false;
            if (!errorMessage) errorMessage = 'Password field cannot be left blank.';
        } else if (password.length < 6) {
            passwordInput.classList.add('invalid-field');
            isValid = false;
            if (!errorMessage) errorMessage = 'Password must consist of at least 6 characters.';
        }

        if (!isValid) {
            // Trigger visual error warning alerts
            if (errorBanner && errorText) {
                errorText.textContent = errorMessage;
                errorBanner.classList.remove('hide');
            }
            showToastNotification(errorMessage, 'danger');
            return;
        }

        // Authentication Loading Sequence Simulation
        const btnText = submitBtn.querySelector('.btn-text');
        const btnLoader = submitBtn.querySelector('.btn-loader');
        
        if (btnText && btnLoader) {
            btnText.classList.add('hide');
            btnLoader.classList.remove('hide');
            submitBtn.setAttribute('disabled', 'true');
        }

        // Wait 1500ms to mock secure cloud authentication
        setTimeout(() => {
            showToastNotification('Authentication successful! Directing to NxtQR Dashboard...', 'success');
            
            setTimeout(() => {
                // Route to primary dashboard workspace
                window.location.href = 'index.html';
            }, 1000);
        }, 1500);
    });
}

/* Light / Dark Mode Toggle Controls */
function initThemeToggle() {
    const btn = document.getElementById('login-theme-btn');
    if (!btn) return;

    // Load active settings if saved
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
    initAuthSubmission();
    initThemeToggle();
});
