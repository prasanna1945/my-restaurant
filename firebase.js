// Firebase configuration and initialization

import { initializeApp } from 'https://www.gstatic.com/firebasejs/9.22.0/firebase-app.js';
import { getAuth, GoogleAuthProvider } from 'https://www.gstatic.com/firebasejs/9.22.0/firebase-auth.js';
import { getFirestore } from 'https://www.gstatic.com/firebasejs/9.22.0/firebase-firestore.js';

const firebaseConfig = {
  apiKey: "AIzaSyAfu0wkV1lpWH2STV2QHdOdX_qH_f-igIA",
  authDomain: "my-restaurant-85b82.firebaseapp.com",
  projectId: "my-restaurant-85b82",
  storageBucket: "my-restaurant-85b82.firebasestorage.app",
  messagingSenderId: "384403974555",
  appId: "1:384403974555:web:13f0859f50c14fad90d93e",
  measurementId: "G-GP8QMMPCH3"
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const provider = new GoogleAuthProvider();
export const db = getFirestore(app);
