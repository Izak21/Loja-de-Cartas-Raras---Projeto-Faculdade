import { initializeApp } from "https://www.gstatic.com/firebasejs/13.0.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/13.0.0/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyBs2qYT7M7pULEkd__k0l9QHN8u8scW3dQ",
  authDomain: "loja-de-cartas-raras.firebaseapp.com",
  projectId: "loja-de-cartas-raras",
  storageBucket: "loja-de-cartas-raras.firebasestorage.app",
  messagingSenderId: "672020173723",
  appId: "1:672020173723:web:cde7d6a1ceceba8ec5873e",
  measurementId: "G-946DJKWGBD"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);

export {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from "https://www.gstatic.com/firebasejs/13.0.0/firebase-auth.js";
