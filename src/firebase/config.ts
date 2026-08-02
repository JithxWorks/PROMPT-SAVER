import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyDfXRNmDA5MWv5FYQLJdQiDlDBs3cmULg4',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'astral-mode-rrtgb.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'astral-mode-rrtgb',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'astral-mode-rrtgb.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '659241798933',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:659241798933:web:7a7ddb9ed8da723b4bed1c',
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

const firestoreDatabaseId = import.meta.env.VITE_FIREBASE_FIRESTORE_DB_ID || 'ai-studio-47b4cbe2-8327-43b9-8632-ea1e7cc48467';

export const db = initializeFirestore(app, {
  localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
}, firestoreDatabaseId);

export default app;
