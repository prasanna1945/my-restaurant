// auth.js
import { auth, googleProvider } from './firebase.js';
import { onAuthStateChanged, signOut } from 'https://www.gstatic.com/firebasejs/9.22.0/firebase-auth.js';

export function setupNavbar(navDivId) {
    const navDiv = document.getElementById(navDivId);
    if(!navDiv) return;

    onAuthStateChanged(auth, user => {
        navDiv.innerHTML = ''; // Clear existing links

        if(user) {
            // Logged-in state: show Cart, Orders, user name, and Logout

            const cartLink = document.createElement('a');
            cartLink.href = 'cart.html';
            cartLink.textContent = 'Cart';
            cartLink.className = 'font-bold text-blue-500 mr-4'; // Bold and no underline

            const ordersLink = document.createElement('a');
            ordersLink.href = 'orders.html';
            ordersLink.textContent = 'Orders';
            ordersLink.className = 'font-bold text-blue-500 mr-4'; // Bold and no underline

            const profile = document.createElement('span');
            profile.textContent = user.displayName || user.email;
            profile.className = 'font-semibold mr-4';

            const logoutBtn = document.createElement('button');
            logoutBtn.textContent = 'Logout';
            logoutBtn.className = 'bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600';
            logoutBtn.addEventListener('click', async () => {
                await signOut(auth);
                window.location.reload();
            });

            // Append in order: Cart → Orders → User → Logout
            navDiv.appendChild(cartLink);
            navDiv.appendChild(ordersLink);
            navDiv.appendChild(profile);
            navDiv.appendChild(logoutBtn);

        } else {
            // Not logged-in state: show login/signup
            const loginLink = document.createElement('a');
            loginLink.href = 'login.html';
            loginLink.textContent = 'Login';
            loginLink.className = 'text-blue-500 mr-4';

            const signupLink = document.createElement('a');
            signupLink.href = 'signup.html';
            signupLink.textContent = 'Sign Up';
            signupLink.className = 'text-blue-500';

            navDiv.appendChild(loginLink);
            navDiv.appendChild(signupLink);
        }
    });
}
