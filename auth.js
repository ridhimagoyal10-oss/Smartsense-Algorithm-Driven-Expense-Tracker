document.addEventListener('DOMContentLoaded', () => {
    // TABS
    const loginTab = document.getElementById('btn-login-tab');
    const signupTab = document.getElementById('btn-signup-tab');
    
    // FORMS
    const loginForm = document.getElementById('login-form');
    const signupForm = document.getElementById('signup-form');

    // MESSAGES
    const loginMsg = document.getElementById('login-msg');
    const signupMsg = document.getElementById('signup-msg');

    // PASS TOGGLES
    const setupPassToggle = (inputId, iconId) => {
        const input = document.getElementById(inputId);
        const icon = document.getElementById(iconId);
        icon.addEventListener('click', () => {
            if (input.type === "password") {
                input.type = "text";
                icon.classList.remove('fa-eye');
                icon.classList.add('fa-eye-slash');
            } else {
                input.type = "password";
                icon.classList.remove('fa-eye-slash');
                icon.classList.add('fa-eye');
            }
        });
    };
    setupPassToggle('login-pass', 'toggle-login-pass');
    setupPassToggle('signup-pass', 'toggle-signup-pass');
    setupPassToggle('signup-pass-confirm', 'toggle-signup-pass-confirm');

    // TAB TOGGLE LOGIC
    loginTab.addEventListener('click', () => {
        loginTab.classList.add('active');
        signupTab.classList.remove('active');
        
        loginForm.classList.add('active-form');
        loginForm.classList.remove('hidden-form');
        signupForm.classList.add('hidden-form');
        signupForm.classList.remove('active-form');

        loginForm.reset();
        loginMsg.textContent = "";
    });

    signupTab.addEventListener('click', () => {
        signupTab.classList.add('active');
        loginTab.classList.remove('active');
        
        signupForm.classList.add('active-form');
        signupForm.classList.remove('hidden-form');
        loginForm.classList.add('hidden-form');
        loginForm.classList.remove('active-form');

        signupForm.reset();
        signupMsg.textContent = "";
        document.getElementById('strength-bar').style.width = '0%';
        document.getElementById('strength-bar').style.background = 'transparent';
        document.getElementById('strength-text').textContent = 'Password Strength';
    });

    // PASSWORD STRENGTH LOGIC
    const signupPassInput = document.getElementById('signup-pass');
    signupPassInput.addEventListener('input', (e) => {
        const val = e.target.value;
        const bar = document.getElementById('strength-bar');
        const text = document.getElementById('strength-text');
        
        let strength = 0;
        if (val.length >= 6) strength += 25;
        if (val.match(/[A-Z]/)) strength += 25;
        if (val.match(/[0-9]/)) strength += 25;
        if (val.match(/[^A-Za-z0-9]/)) strength += 25;

        bar.style.width = `${strength}%`;

        if (strength <= 25) { bar.style.background = '#ef4444'; text.textContent = 'Weak'; text.style.color = '#ef4444'; }
        else if (strength <= 50) { bar.style.background = '#eab308'; text.textContent = 'Fair'; text.style.color = '#eab308'; }
        else if (strength <= 75) { bar.style.background = '#3b82f6'; text.textContent = 'Good'; text.style.color = '#3b82f6'; }
        else { bar.style.background = '#22c55e'; text.textContent = 'Strong'; text.style.color = '#22c55e'; }
        
        if (val.length === 0) { bar.style.width = '0%'; text.textContent = 'Password Strength'; text.style.color='var(--text-secondary)'; }
    });

    // LOGIN ACTION
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const user = document.getElementById('login-user').value.trim();
        const pass = document.getElementById('login-pass').value.trim();

        const storedHash = localStorage.getItem(`auth_${user}`);
        if(storedHash && storedHash === pass) {
            loginMsg.style.color = '#22c55e';
            loginMsg.innerHTML = '<i class="fa-solid fa-circle-check"></i> Authentication secure. Routing to Dashboard...';
            localStorage.setItem('isAuthenticated', 'true');
            localStorage.setItem('currentUser', user);
            setTimeout(() => window.location.href = 'index.html', 800);
        } else {
            loginMsg.style.color = '#ef4444';
            loginMsg.innerHTML = '<i class="fa-solid fa-circle-exclamation"></i> Invalid credentials or user not found.';
        }
    });

    // SIGNUP ACTION
    signupForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const user = document.getElementById('signup-user').value.trim();
        const email = document.getElementById('signup-email').value.trim();
        const pass = document.getElementById('signup-pass').value.trim();
        const confirmPass = document.getElementById('signup-pass-confirm').value.trim();

        if (pass !== confirmPass) {
            signupMsg.style.color = '#ef4444';
            signupMsg.innerHTML = '<i class="fa-solid fa-circle-exclamation"></i> Passwords do not match!';
            return;
        }

        if (localStorage.getItem(`auth_${user}`)) {
            signupMsg.style.color = '#ef4444';
            signupMsg.innerHTML = '<i class="fa-solid fa-circle-exclamation"></i> Username already taken.';
            return;
        }

        // Simulate successful register
        localStorage.setItem(`auth_${user}`, pass);
        localStorage.setItem(`auth_email_${user}`, email);
        
        signupMsg.style.color = '#22c55e';
        signupMsg.innerHTML = '<i class="fa-solid fa-circle-check"></i> Account created securely! Redirecting to login...';
        
        setTimeout(() => loginTab.click(), 1500);
    });

    // FAST FORWARD IF LOGGED IN
    if (localStorage.getItem('isAuthenticated') === 'true') {
        window.location.href = 'index.html';
    }
});
