import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import { getFirestore, type Firestore } from 'firebase/firestore';

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDX-f-tfLvo3Uv8K5h8d366JX1xBfz6VYs",
  authDomain: "comrupa999app.firebaseapp.com",
  projectId: "comrupa999app",
  storageBucket: "comrupa999app.firebasestorage.app",
  messagingSenderId: "441689891786",
  appId: "1:441689891786:web:800d127f60d36666182533",
  databaseURL: "https://comrupa999app-default-rtdb.asia-southeast1.firebasedatabase.app"
};

// Initialize Firebase (works on both client and server)
let app: FirebaseApp;
let db: Firestore;

try {
  app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
  db = getFirestore(app);
} catch (error) {
  // Surface a clear initialization error to help callers fail fast
  console.error('Failed to initialize Firebase client SDK', error);
  throw error;
}

export { db };
export default app;
