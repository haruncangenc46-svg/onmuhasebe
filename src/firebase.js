// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getAnalytics } from "firebase/analytics";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyB9dRD9DodutxWMh-bc6Z3vJz5nP5TsrhI",
  authDomain: "onmuhasbebe.firebaseapp.com",
  projectId: "onmuhasbebe",
  storageBucket: "onmuhasbebe.firebasestorage.app",
  messagingSenderId: "20045022123",
  appId: "1:20045022123:web:45f7838c5a5bd2ab3288ee",
  measurementId: "G-SHB0TNKF64"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
const auth = getAuth(app);
const db = getFirestore(app);
const analytics = getAnalytics(app);


// Export the services
export { auth, db, analytics };
