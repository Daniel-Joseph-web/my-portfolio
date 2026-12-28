"use client";

import { getApp, getApps, initializeApp, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";

let firebaseAuth: Auth | null = null;

function firebaseConfig() {
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  const authDomain = process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN;
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  const appId = process.env.NEXT_PUBLIC_FIREBASE_APP_ID;
  if (!apiKey || !authDomain || !projectId || !appId) return null;
  return { apiKey, authDomain, projectId, appId };
}

export function getFirebaseAuth() {
  if (typeof window === "undefined") return null;
  if (firebaseAuth) return firebaseAuth;
  const config = firebaseConfig();
  if (!config) return null;
  const app: FirebaseApp = getApps().some((candidate) => candidate.name === "mechanizo-auth")
    ? getApp("mechanizo-auth")
    : initializeApp(config, "mechanizo-auth");
  firebaseAuth = getAuth(app);
  return firebaseAuth;
}

export async function getCurrentFirebaseUser() {
  const auth = getFirebaseAuth();
  if (!auth) return null;
  await auth.authStateReady();
  return auth.currentUser;
}
