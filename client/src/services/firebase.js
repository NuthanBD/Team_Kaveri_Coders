import { getAnalytics } from "firebase/analytics";
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { collection, doc, getDoc, getDocs, getFirestore, setDoc } from "firebase/firestore";

export const firebaseConfig = {
  apiKey: "AIzaSyC5kgvmJYl_wNxrxWbvwUoJwZykX1LT1GU",
  authDomain: "relay-7e806.firebaseapp.com",
  projectId: "relay-7e806",
  storageBucket: "relay-7e806.firebasestorage.app",
  messagingSenderId: "973873000241",
  appId: "1:973873000241:web:518f6eff6187192618ca10",
  measurementId: "G-0SN51R4R6M"
};

const firebaseApp = initializeApp(firebaseConfig);
const firestore = getFirestore(firebaseApp);
const auth = getAuth(firebaseApp);
const analytics = typeof window === "undefined" ? null : getAnalytics(firebaseApp);

export const FIRESTORE_COLLECTIONS = Object.freeze({
  incidents: "incidents",
  riskAreas: "riskAreas",
  shelters: "shelters",
  rescueRequests: "rescueRequests",
  missingPersons: "missingPersons",
  supplies: "supplies",
  foodAllocations: "foodAllocations",
  auditEvents: "auditEvents",
  donations: "donations",
  users: "users"
});

export function getFirebaseConnection() {
  return { app: firebaseApp, auth, firestore, analytics };
}

export { auth };

export async function getCloudUser(uid) {
  const snapshot = await getDoc(doc(firestore, FIRESTORE_COLLECTIONS.users, uid));
  return snapshot.exists() ? { id: snapshot.id, ...snapshot.data() } : null;
}

export async function listCloudRecords(collectionName) {
  const snapshot = await getDocs(collection(firestore, collectionName));
  return snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
}

export async function saveCloudRecord(collectionName, record) {
  await setDoc(doc(firestore, collectionName, String(record.id)), record, { merge: true });
  return record;
}
