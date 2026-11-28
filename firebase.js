
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js";

import {
  getAuth,
  setPersistence,
  browserLocalPersistence
} from "https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js";

import { getFirestore } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDmycl13Y9qrPXJ9keRevCmLfpPGKaJNW0",
  authDomain: "chatnova-d7da1.firebaseapp.com",
  projectId: "chatnova-d7da1",
  storageBucket: "chatnova-d7da1.firebasestorage.app",
  messagingSenderId: "536612698081",
  appId: "1:536612698081:web:431fa3ecdf6640bf2644a0"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Authentication
export const auth = getAuth(app);

// Initialize Firestore
export const db = getFirestore(app);

// Preserve login after browser refresh
await setPersistence(auth, browserLocalPersistence);
