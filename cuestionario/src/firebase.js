import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const app = initializeApp({
  apiKey: "AIzaSyC1Vz3qqxBAuDcPKouX-LXE1FWH9ylbw88",
  authDomain: "posadaef-9ac19.firebaseapp.com",
  projectId: "posadaef-9ac19",
  storageBucket: "posadaef-9ac19.firebasestorage.app",
  messagingSenderId: "802323405804",
  appId: "1:802323405804:web:467ec267fe877c1d9bbec9",
});

export const db = getFirestore(app);
export const auth = getAuth(app);
export const QID = "principal";
// PIN simple para entrar a /admin
export const ADMIN_PIN = "posada2026";
