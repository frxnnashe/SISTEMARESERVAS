import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCZNpeQwQMH5uCSP6OmniMMMaqiuxCXUCs",
  authDomain: "appreservasmejorado.firebaseapp.com",
  projectId: "appreservasmejorado",
  storageBucket: "appreservasmejorado.firebasestorage.app",
  messagingSenderId: "958615332125",
  appId: "1:958615332125:web:a5705fbcbd85ebabc82df4"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);