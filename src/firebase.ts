import { readFileSync } from "node:fs";
import { cert, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";
import { json } from "body-parser";

const chave = process.env.FIREBASE_SERVICE_ACCOUNT
    ? JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)
    : JSON.parse(readFileSync("./serviceAccountKey.json", "utf-8"));

initializeApp({ credential: cert(chave) });

export const db = getFirestore();
export const auth = getAuth();
