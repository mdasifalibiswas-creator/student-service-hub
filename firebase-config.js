/* ============================================================
   FIREBASE CONFIGURATION
   ============================================================ */

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getFirestore, collection, addDoc, doc, getDoc, getDocs, updateDoc,
  deleteDoc, query, where, orderBy, serverTimestamp, onSnapshot, limit
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import {
  getStorage, ref, uploadBytes, getDownloadURL
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-storage.js";
import {
  getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyBRsWZvEe4m7Hyah1xSi8hp7s4etjplu5I",
  authDomain: "student-service-hub-d8b54.firebaseapp.com",
  projectId: "student-service-hub-d8b54",
  storageBucket: "student-service-hub-d8b54.firebasestorage.app",
  messagingSenderId: "942576953549",
  appId: "1:942576953549:web:a95e058806932208b7a184",
  measurementId: "G-T1L2K6VC50"
};

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const storage = getStorage(app);
export const auth = getAuth(app);

export {
  collection, addDoc, doc, getDoc, getDocs, updateDoc, deleteDoc,
  query, where, orderBy, serverTimestamp, onSnapshot, limit,
  ref, uploadBytes, getDownloadURL,
  signInWithEmailAndPassword, signOut, onAuthStateChanged
};