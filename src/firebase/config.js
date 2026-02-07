import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID
};

// Initialize Firebase
let app;
let auth;
let db;
let storage;

try {
    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
    storage = getStorage(app);
} catch (error) {
    console.error("Firebase Initialization Failed:", error);
    // Provide dummy objects strictly to prevent crash if config is still wrong
    app = {};
    auth = {
        currentUser: null,
        onAuthStateChanged: (auth, callback) => {
            // SAFE FALLBACK: If real auth failed, tell the app we are not logged in.
            // This stops the infinite loading spinner.
            if (typeof callback === 'function') callback(null);
            return () => { };
        }
    };
    db = {};
    storage = {};
}

export { auth, db, storage };
export default app;
