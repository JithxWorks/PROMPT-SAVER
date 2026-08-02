import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyDKhHqQ7sWLWAWdpbhf-hsqsXqMhc18rno",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "prompt-2fbcb.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "prompt-2fbcb",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "prompt-2fbcb.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "146639350847",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:146639350847:web:352a95f48062c24cd35c8a",
  measurementId: "G-EX8SNPCJK7"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export const db = initializeFirestore(app, {
  localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
});

export default app;
