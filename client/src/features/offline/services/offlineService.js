import { database } from "../db/database";
import { getRepositoryByEntityType } from "../db/repositories";
import { createEvent } from "./eventService";
import { isOnline } from "./networkService";
import { sendEventsBatch } from "./syncService";
import { SYNC_STATUS } from "../utils/constants";

function withTimestamp(data) {
  return {
    ...data,
    timestamp: data.timestamp ?? new Date().toISOString()
  };
}

async function persistEntity(entityType, entityId, data) {
  const repository = getRepositoryByEntityType(entityType);
  const record = withTimestamp({
    ...data,
    id: entityId
  });

  await repository.create(record);
  return record;
}

export async function createEntity({ entityType, entityId, eventType, data, deviceId }) {
  const record = await persistEntity(entityType, entityId, data);
  const event = await createEvent({
    eventType,
    entityType,
    entityId,
    payload: record,
    deviceId,
    syncStatus: SYNC_STATUS.PENDING
  });

  if (isOnline()) {
    try {
      await sendEventsBatch([event]);
      await database.syncQueue.update(event.id, { syncStatus: SYNC_STATUS.SYNCED });
      return { record, event: { ...event, syncStatus: SYNC_STATUS.SYNCED }, synced: true };
    } catch (error) {
      return {
        record,
        event,
        synced: false,
        error: error.message
      };
    }
  }

  return { record, event, synced: false };
}

export async function updateEntity({ entityType, entityId, eventType, data, deviceId }) {
  const repository = getRepositoryByEntityType(entityType);
  const existing = await repository.getById(entityId);
  const record = withTimestamp({
    ...(existing ?? { id: entityId }),
    ...data,
    id: entityId
  });

  await repository.create(record);

  const event = await createEvent({
    eventType,
    entityType,
    entityId,
    payload: record,
    deviceId,
    syncStatus: SYNC_STATUS.PENDING
  });

  return { record, event, synced: false };
}

export async function deleteEntity({ entityType, entityId, eventType, deviceId }) {
  const repository = getRepositoryByEntityType(entityType);
  const existing = await repository.getById(entityId);
  await repository.delete(entityId);

  const event = await createEvent({
    eventType,
    entityType,
    entityId,
    payload: { id: entityId, deleted: true, previous: existing ?? null },
    deviceId,
    syncStatus: SYNC_STATUS.PENDING
  });

  return { record: null, event, synced: false };
}

export const offlineService = {
  createEntity,
  updateEntity,
  deleteEntity
};
