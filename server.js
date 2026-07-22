const API_URL = 'https://kazus.onrender.com';

// Открытие и закрытие модального окна
function toggleAuthModal() {
    const modal = document.getElementById('auth-modal') || document.querySelector('.modal-overlay');
    if (modal) {
        modal.classList.toggle('active');
    }
}

// Переключение между Входом и Регистрацией
function switchTab(tab) {
    const loginForm = document.getElementById('form-login');
    const registerForm = document.getElementById('form-register');
    
    if (tab === 'login') {
        if (loginForm) loginForm.style.display = 'block';
        if (registerForm) registerForm.style.display = 'none';
    } else if (tab === 'register') {
        if (loginForm) loginForm.style.display = 'none';
        if (registerForm) registerForm.style.display = 'block';
    }
}

// ОБРАБОТКА ВХОДА
async function handleLogin(event) {
    if (event) event.preventDefault();

    const emailInput = document.querySelector('#form-login input[type="email"]') || document.querySelector('input[type="email"]');
    const passwordInput = document.querySelector('#form-login input[type="password"]') || document.querySelector('input[type="password"]');
    const errorDiv = document.getElementById('auth-error');

    const email = emailInput ? emailInput.value : '';
    const password = passwordInput ? passwordInput.value : '';

    if (errorDiv) errorDiv.textContent = '';

    try {
        const response = await fetch(`${API_URL}/api/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (response.ok) {
            localStorage.setItem('role', data.role);
            localStorage.setItem('userEmail', data.email);

            if (data.role === 'admin') {
                window.location.href = 'admin.html';
            } else {
                window.location.reload();
            }
        } else {
            if (errorDiv) errorDiv.textContent = data.message || 'Ошибка входа';
        }
    } catch (error) {
        if (errorDiv) errorDiv.textContent = 'Ошибка соединения с сервером';
    }
}

// ОБРАБОТКА РЕГИСТРАЦИИ
async function handleRegister(event) {
    if (event) event.preventDefault();

    const emailInput = document.querySelector('#form-register input[type="email"]');
    const passwordInput = document.querySelector('#form-register input[type="password"]');
    const errorDiv = document.getElementById('auth-error');

    const email = emailInput ? emailInput.value : '';
    const password = passwordInput ? passwordInput.value : '';

    try {
        const response = await fetch(`${API_URL}/api/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password, provider: 'local' })
        });

        const data = await response.json();

        if (response.ok) {
            alert('Регистрация прошла успешно! Теперь войдите.');
            switchTab('login');
        } else {
            if (errorDiv) errorDiv.textContent = data.message || 'Ошибка регистрации';
        }
    } catch (error) {
        if (errorDiv) errorDiv.textContent = 'Ошибка соединения с сервером';
    }
}

// Привязка форм при загрузке
document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('form-login');
    const registerForm = document.getElementById('form-register');

    if (loginForm) loginForm.addEventListener('submit', handleLogin);
    if (registerForm) registerForm.addEventListener('submit', handleRegister);
});
