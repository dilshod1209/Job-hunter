import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { getFirestore, doc, getDocFromServer } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

// Standard login function using popup
export const loginWithGoogle = async () => {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  } catch (error) {
    console.error("Login failed:", error);
    throw error;
  }
};

// Phone to Email converter for Firebase Auth
export const phoneToEmail = (phone: string) => {
  // Clean phone number (only digits)
  const cleanPhone = phone.replace(/\D/g, '');
  return `${cleanPhone}@job-hunter.uz`;
};

export const loginWithPhone = async (phone: string, pass: string) => {
  const email = phoneToEmail(phone);
  const result = await signInWithEmailAndPassword(auth, email, pass);
  return result.user;
};

export const registerWithPhone = async (phone: string, pass: string) => {
  const email = phoneToEmail(phone);
  const result = await createUserWithEmailAndPassword(auth, email, pass);
  return result.user;
};

// Standard logout
export const logout = () => auth.signOut();

// Test connection as required by guidelines
async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error("Please check your Firebase configuration.");
    }
  }
}
testConnection();
