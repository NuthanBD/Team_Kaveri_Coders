import QRCode from "qrcode";
import { database } from "../db/database";
import { eventRepository } from "../db/repositories";
import { DEFAULT_DEVICE_ID, SYNC_STATUS } from "../utils/constants";
import { verifyEventHash } from "../utils/hash";
import { enqueueEvent, getPendingEvents } from "./eventService";

export async function createRelayPacket(deviceId = DEFAULT_DEVICE_ID) {
  return {
    version: 1,
    deviceId,
    createdAt: new Date().toISOString(),
    events: await getPendingEvents()
  };
}

export function serializeRelayPacket(packet) {
  return JSON.stringify(packet);
}

export async function generateRelayQRCode(packet) {
  return QRCode.toDataURL(serializeRelayPacket(packet));
}

export async function validateRelayPacket(packet) {
  if (!packet || packet.version !== 1 || !Array.isArray(packet.events)) {
    return { valid: false, error: "Invalid relay packet format" };
  }

  for (const event of packet.events) {
    const validHash = await verifyEventHash(event);
    if (!validHash) {
      return { valid: false, error: "Invalid event hash", brokenEventId: event.id };
    }
  }

  return { valid: true };
}

export async function importRelayPacket(serializedPacket) {
  let packet;

  try {
    packet =
      typeof serializedPacket === "string" ? JSON.parse(serializedPacket) : serializedPacket;
  } catch {
    return { imported: 0, duplicates: 0, valid: false, error: "Invalid JSON" };
  }

  const validation = await validateRelayPacket(packet);
  if (!validation.valid) {
    return { imported: 0, duplicates: 0, ...validation };
  }

  let imported = 0;
  let duplicates = 0;

  await database.transaction("rw", database.events, database.syncQueue, async () => {
    for (const event of packet.events) {
      const existing = await database.events.get(event.id);

      if (existing) {
        duplicates += 1;
        continue;
      }

      const importedEvent = { ...event };
      const queueEvent = {
        ...event,
        syncStatus:
          event.syncStatus === SYNC_STATUS.SYNCED ? SYNC_STATUS.SYNCED : SYNC_STATUS.PENDING
      };

      await database.events.put(importedEvent);

      if (queueEvent.syncStatus !== SYNC_STATUS.SYNCED) {
        await database.syncQueue.put(queueEvent);
      }

      imported += 1;
    }
  });

  return { imported, duplicates, valid: true };
}

export async function listRelayEvents() {
  return eventRepository.getAll();
}

export const relayService = {
  createRelayPacket,
  serializeRelayPacket,
  generateRelayQRCode,
  importRelayPacket,
  validateRelayPacket,
  listRelayEvents,
  enqueueEvent
};
