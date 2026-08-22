import { eventRepository } from "../db/repositories";

function canonicalize(value) {
  if (Array.isArray(value)) {
    return value.map(canonicalize);
  }

  if (value && typeof value === "object") {
    return Object.keys(value)
      .sort()
      .reduce((result, key) => {
        if (value[key] !== undefined) {
          result[key] = canonicalize(value[key]);
        }
        return result;
      }, {});
  }

  return value;
}

export function canonicalSerialize(data) {
  return JSON.stringify(canonicalize(data));
}

export async function generateHash(data) {
  const input = typeof data === "string" ? data : canonicalSerialize(data);
  const bytes = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest("SHA-256", bytes);

  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

export async function generateEventHash(event) {
  const hashableEvent = {
    id: event.id,
    eventType: event.eventType,
    entityType: event.entityType,
    entityId: event.entityId,
    payload: event.payload,
    deviceId: event.deviceId,
    timestamp: event.timestamp,
    previousHash: event.previousHash,
    syncStatus: event.syncStatus
  };

  return generateHash(hashableEvent);
}

export async function verifyEventHash(event) {
  const expectedHash = await generateEventHash(event);
  return expectedHash === event.hash;
}

export async function verifyLedgerIntegrity() {
  const events = await eventRepository.getAll();
  const orderedEvents = events.sort((left, right) => {
    if (left.timestamp === right.timestamp) {
      return left.id.localeCompare(right.id);
    }
    return left.timestamp.localeCompare(right.timestamp);
  });

  let previousHash = null;

  for (const event of orderedEvents) {
    if (event.previousHash !== previousHash) {
      return { valid: false, brokenEventId: event.id };
    }

    const validHash = await verifyEventHash(event);
    if (!validHash) {
      return { valid: false, brokenEventId: event.id };
    }

    previousHash = event.hash;
  }

  return { valid: true };
}
