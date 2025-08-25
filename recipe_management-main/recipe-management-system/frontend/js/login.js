// frontend/js/login.js

document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('login-form');
    const errorEl = document.getElementById('login-error');

    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        errorEl.classList.add('hidden');
        const email = document.getElementById('email').value;

        try {
            const result = await loginOrRegister(email);
            localStorage.setItem('userEmail', result.user.email);
            localStorage.setItem('userProfile', JSON.stringify(result.user));
            window.location.href = 'index.html';
        } catch (error) {
            console.error('Login failed:', error);
            errorEl.classList.remove('hidden');
        }
    });
});
