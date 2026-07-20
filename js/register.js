const registerForm = document.getElementById('register-form');

// حماية الصفحة من الوصول إذا المستخدم مسجل بالفعل
window.addEventListener('DOMContentLoaded', () => {
    if(localStorage.getItem('loggedIn')){
        window.location.href = 'home.html';
    }
});

registerForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = document.getElementById('register-name').value.trim();
    const email = document.getElementById('register-email').value.trim().toLowerCase();
    const password = document.getElementById('register-password').value;

    if(localStorage.getItem(email)){
        alert("Account already exists!");
    } else {
        // تخزين بيانات المستخدم فقط
        localStorage.setItem(email, JSON.stringify({ name, email, password }));

        alert("Account registered successfully!");
        registerForm.reset();

        // تحويل المستخدم للصفحة login.html
        window.location.href = 'index.html';
    }
});


