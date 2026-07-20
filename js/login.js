const loginForm = document.getElementById('login-form');

// حماية الصفحة من الوصول إذا المستخدم مسجل بالفعل
window.addEventListener('DOMContentLoaded', () => {
    if(localStorage.getItem('loggedIn')){
        window.location.href = 'home.html';
    }
});

loginForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const email = document.getElementById('login-email').value.trim().toLowerCase();
    const password = document.getElementById('login-password').value;

    const user = JSON.parse(localStorage.getItem(email));

    if(user && user.password === password){
        alert(`Welcome back, ${user.name}!`);
        loginForm.reset();

        // تسجيل الدخول
        localStorage.setItem('loggedIn', 'true');
        localStorage.setItem('currentUser', email);

        window.location.href = 'home.html';
    } else {
        alert("Invalid email or password!");
    }
});
