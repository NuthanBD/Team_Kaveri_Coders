import { incidents as demoIncidents } from "../data/demoData";
import { FIRESTORE_COLLECTIONS, listCloudRecords, saveCloudRecord } from "./firebase";

async function request(path, init) {
  const response = await fetch(path, {
    headers: { Accept: "application/json", ...init?.headers },
    ...init
  });
  if (!response.ok) throw new Error(`Request failed with status ${response.status}`);
  return response.json();
}

export async function getIncidents() {
  try {
    const records = await request("/api/incidents");
    return records.map((incident) => ({
      ...incident,
      lat: incident.lat ?? incident.latitude,
      lng: incident.lng ?? incident.longitude,
      location: incident.location ?? `${incident.latitude}, ${incident.longitude}`,
      severity: typeof incident.severity === "number" ? severityLabel(incident.severity) : incident.severity,
      time: relativeTime(incident.timestamp)
    }));
  } catch {
    try {
      const cloudRecords = await listCloudRecords(FIRESTORE_COLLECTIONS.incidents);
      return cloudRecords.length ? cloudRecords.map(normalizeIncident) : demoIncidents;
    } catch {
      return demoIncidents;
    }
  }
}

export async function getDashboardStats() {
  const response = await request("/api/dashboard");
  return response;
}

export async function createDonation(payload) {
  let donation;
  try {
    donation = await request("/api/donations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
  } catch {
    donation = { ...payload, id: `DON-${Date.now()}`, status: "pending", timestamp: new Date().toISOString() };
  }
  await mirrorCloudRecord(FIRESTORE_COLLECTIONS.donations, donation);
  return donation;
}

export async function getResource(path, fallback) {
  try {
    return await request(path);
  } catch {
    return fallback;
  }
}

export async function createIncident(payload) {
  let incident;
  try {
    incident = await request("/api/incidents", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
  } catch {
    incident = { ...payload, id: payload.id ?? `INC-${Date.now()}`, status: "reported", timestamp: new Date().toISOString(), riskScore: Number(payload.severity) || 0 };
  }
  await mirrorCloudRecord(FIRESTORE_COLLECTIONS.incidents, incident);
  return incident;
}

export const getMissingPersons = (fallback) => getResource("/api/missing-persons", fallback);
export async function createMissingPerson(payload) {
  let person;
  try {
    person = await request("/api/missing-persons", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
  } catch {
    person = { ...payload, id: payload.id ?? `MP-${Date.now()}`, status: "missing", timestamp: new Date().toISOString() };
  }
  await mirrorCloudRecord(FIRESTORE_COLLECTIONS.missingPersons, person);
  return person;
}

export const updateMissingPerson = (id, payload) => request(`/api/missing-persons/${id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
export const getShelters = (fallback) => getResource("/api/shelters", fallback);
export async function createShelter(payload) {
  let shelter;
  try {
    shelter = await request("/api/shelters", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
  } catch {
    shelter = { ...payload, id: payload.id ?? `S-${Date.now()}`, status: "available" };
  }
  await mirrorCloudRecord(FIRESTORE_COLLECTIONS.shelters, shelter);
  return shelter;
}

function normalizeIncident(incident) {
  return {
    ...incident,
    lat: incident.lat ?? incident.latitude,
    lng: incident.lng ?? incident.longitude,
    location: incident.location ?? `${incident.latitude}, ${incident.longitude}`,
    severity: typeof incident.severity === "number" ? severityLabel(incident.severity) : incident.severity,
    time: incident.time ?? relativeTime(incident.timestamp)
  };
}

function severityLabel(value) {
  if (value >= 85) return "Critical";
  if (value >= 65) return "High";
  if (value >= 40) return "Medium";
  return "Low";
}

function relativeTime(timestamp) {
  const elapsedMinutes = Math.max(0, Math.round((Date.now() - Date.parse(timestamp)) / 60000));
  if (elapsedMinutes < 60) return `${elapsedMinutes} min ago`;
  const elapsedHours = Math.round(elapsedMinutes / 60);
  return `${elapsedHours} hr${elapsedHours === 1 ? "" : "s"} ago`;
}

async function mirrorCloudRecord(collectionName, record) {
  try {
    await saveCloudRecord(collectionName, record);
  } catch {
    // Firestore is an optional mirror; the existing API/offline path remains available.
  }
}
