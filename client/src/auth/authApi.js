const AUTH_SESSION_KEY = "relay_demo_session";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut } from "firebase/auth";
import { FIRESTORE_COLLECTIONS, auth, getCloudUser, saveCloudRecord } from "../services/firebase";
import { loginUser, registerLocalAccount } from "./demoAuth";

async function request(path, payload) {
  const response = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.error || "Authentication request failed.");
  return body.user;
}

export function getAuthSession() {
  try {
    return JSON.parse(localStorage.getItem(AUTH_SESSION_KEY) || "null");
  } catch {
    return null;
  }
}

export async function loginWithDatabase(email, password) {
  let user;
  try {
    user = await request("/api/auth/login", { email, password });
  } catch (backendError) {
    try {
      const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
      let profile = null;
      try { profile = await getCloudUser(credential.user.uid); } catch { /* Auth remains valid if profile reads are restricted. */ }
      user = profile || {
        id: credential.user.uid,
        name: credential.user.displayName || credential.user.email,
        email: credential.user.email,
        role: "USER"
      };
    } catch (firebaseError) {
      try {
        const localUser = loginUser(email, password);
        localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(localUser));
        return localUser;
      } catch {
        // Preserve the Firebase error when no local fallback account matches.
      }
      throw new Error(firebaseMessage(firebaseError, backendError.message), { cause: firebaseError });
    }
  }
  localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(user));
  return user;
}

export async function registerWithDatabase(account) {
  let user;
  try {
    user = await request("/api/auth/register", account);
  } catch (backendError) {
    try {
      const credential = await createUserWithEmailAndPassword(auth, account.email.trim(), account.password);
      user = { id: credential.user.uid, name: account.name.trim(), email: credential.user.email, role: account.role || "USER" };
      try { await saveCloudRecord(FIRESTORE_COLLECTIONS.users, user); } catch { /* Auth remains valid if Firestore rules are not configured yet. */ }
    } catch (firebaseError) {
      if (firebaseError?.code === "auth/configuration-not-found" || firebaseError?.code === "auth/network-request-failed") {
        const localUser = registerLocalAccount(account);
        localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(localUser));
        return localUser;
      }
      throw new Error(firebaseMessage(firebaseError, backendError.message), { cause: firebaseError });
    }
  }
  localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(user));
  return user;
}

export async function clearAuthSession() {
  localStorage.removeItem(AUTH_SESSION_KEY);
  try { await signOut(auth); } catch { /* Already signed out or offline. */ }
}

function firebaseMessage(error, fallback) {
  if (error?.code === "auth/configuration-not-found") return "Firebase Authentication is not configured. Enable Email/Password in Firebase Console for the relay-7e806 project.";
  if (error?.code === "auth/operation-not-allowed") return "Enable Email/Password sign-in in Firebase Authentication.";
  if (error?.code === "auth/invalid-credential" || error?.code === "auth/user-not-found" || error?.code === "auth/wrong-password") return "Invalid email or password.";
  if (error?.code === "auth/email-already-in-use") return "An account already exists for this email.";
  if (error?.code === "auth/weak-password") return "Password must be at least 6 characters.";
  if (error?.code === "auth/network-request-failed") return "Firebase could not be reached. Check your connection.";
  return fallback || "Authentication request failed.";
}
