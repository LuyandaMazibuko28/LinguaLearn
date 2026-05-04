// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Your web app's Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyDcMSWM_KsluOnZCySi1gzhtZ2I5DiZkus",
    authDomain: "lingualearn-dabd9.firebaseapp.com",
    projectId: "lingualearn-dabd9",
    storageBucket: "lingualearn-dabd9.firebasestorage.app",
    messagingSenderId: "1068830841502",
    appId: "1:1068830841502:web:87573869158283b629f98f"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);