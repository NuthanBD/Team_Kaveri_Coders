import { database } from "../db/database";
import { eventRepository, syncQueueRepository } from "../db/repositories";
import { DEFAULT_DEVICE_ID, ID_PREFIXES, SYNC_STATUS } from "../utils/constants";
import { formatId } from "../utils/idGenerator";
import { generateEventHash } from "../utils/hash";

function utcNow() {
  return new Date().toISOString();
}

async function getLastEvent() {
  const events = await eventRepository.getAll();

  return events
    .sort((left, right) => {
      if (left.timestamp === right.timestamp) {
        return left.id.localeCompare(right.id);
      }
      return left.timestamp.localeCompare(right.timestamp);
    })
    .at(-1);
}

async function generateEventId() {
  const eventCount = await database.events.count();
  return formatId(ID_PREFIXES.event, eventCount + 1);
}

export async function createEvent({
  eventType,
  entityType,
  entityId,
  payload,
  deviceId = DEFAULT_DEVICE_ID,
  syncStatus = SYNC_STATUS.PENDING
}) {
  const previousEvent = await getLastEvent();
  const event = {
    id: await generateEventId(),
    eventType,
    entityType,
    entityId,
    payload,
    deviceId,
    timestamp: utcNow(),
    previousHash: previousEvent?.hash ?? null,
    hash: null,
    syncStatus
  };

  event.hash = await generateEventHash(event);

  await database.transaction("rw", database.events, database.syncQueue, async () => {
    await database.events.put(event);
    await database.syncQueue.put(event);
  });

  return event;
}

export async function enqueueEvent(event) {
  const queuedEvent = {
    ...event,
    syncStatus: event.syncStatus ?? SYNC_STATUS.PENDING
  };
  await syncQueueRepository.create(queuedEvent);
  return queuedEvent;
}

export async function getPendingEvents() {
  return database.syncQueue
    .where("syncStatus")
    .anyOf(SYNC_STATUS.PENDING, SYNC_STATUS.FAILED)
    .toArray();
}

async function updateEventStatus(eventId, syncStatus) {
  await syncQueueRepository.update(eventId, { syncStatus });

  return syncQueueRepository.getById(eventId);
}

export async function markSyncing(eventId) {
  return updateEventStatus(eventId, SYNC_STATUS.SYNCING);
}

export async function markSynced(eventId) {
  return updateEventStatus(eventId, SYNC_STATUS.SYNCED);
}

export async function markFailed(eventId) {
  return updateEventStatus(eventId, SYNC_STATUS.FAILED);
}

export async function getAllEvents() {
  return eventRepository.getAll();
}

export const eventService = {
  createEvent,
  enqueueEvent,
  getPendingEvents,
  markSyncing,
  markSynced,
  markFailed,
  getAllEvents
};
