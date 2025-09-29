// auth.js
import { auth, provider, db } from './firebase.js';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, signInWithPopup, signOut, onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/9.22.0/firebase-auth.js';
import { doc, setDoc, getDoc } from 'https://www.gstatic.com/firebasejs/9.22.0/firebase-firestore.js';

export function setupNavbar(navLinksId){
    const navLinks = document.getElementById(navLinksId);
    onAuthStateChanged(auth, async user => {
        if(user){
            navLinks.innerHTML = `
                <a href="cart.html">Cart</a>
                <a href="orders.html">Orders</a>
                <span>${user.email}</span>
                <a href="#" id="logoutBtn">Logout</a>
            `;
            document.getElementById('logoutBtn').addEventListener('click', async ()=>{
                await signOut(auth);
                window.location.reload();
            });
        } else {
            navLinks.innerHTML = `
                <a href="login.html">Login</a>
                <a href="signup.html">Sign Up</a>
            `;
        }
    });
}

// Email login
export function loginEmail(email,password){
    return signInWithEmailAndPassword(auth,email,password);
}

// Email signup with role 'customer' default
export async function signupEmail(email,password){
    const res = await createUserWithEmailAndPassword(auth,email,password);
    await setDoc(doc(db,'users',res.user.uid), {role:'customer', email:email});
    return res;
}

// Google login with default role
export async function loginGoogle(){
    const res = await signInWithPopup(auth,provider);
    const userDoc = await getDoc(doc(db,'users',res.user.uid));
    if(!userDoc.exists()){
        await setDoc(doc(db,'users',res.user.uid), {role:'customer', email:res.user.email});
    }
    return res;
}
