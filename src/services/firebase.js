import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: import.meta.env?.VITE_FIREBASE_API_KEY || "mock-key",
  authDomain: import.meta.env?.VITE_FIREBASE_AUTH_DOMAIN || "mock-domain",
  projectId: import.meta.env?.VITE_FIREBASE_PROJECT_ID || "mock-project",
  storageBucket: import.meta.env?.VITE_FIREBASE_STORAGE_BUCKET || "mock-bucket",
  messagingSenderId: import.meta.env?.VITE_FIREBASE_MESSAGING_SENDER_ID || "mock-sender",
  appId: import.meta.env?.VITE_FIREBASE_APP_ID || "mock-app"
};

// Avoid re-initialization if imported multiple times or during HMR
const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

export { app, auth, db };
export default app;
