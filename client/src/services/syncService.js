import { database } from "../db/database";
import { SYNC_ENDPOINT, SYNC_STATUS } from "../utils/constants";
import { getPendingEvents, markFailed, markSynced, markSyncing } from "./eventService";
import { isOnline } from "./networkService";

export async function sendEventsBatch(events, endpoint = SYNC_ENDPOINT) {
  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ events })
  });

  if (!response.ok) {
    throw new Error(`Sync failed with status ${response.status}`);
  }

  return response.json().catch(() => ({ acknowledged: true }));
}

export async function syncPendingEvents() {
  if (!isOnline()) {
    return { synced: 0, failed: 0, online: false };
  }

  const pendingEvents = await getPendingEvents();
  if (pendingEvents.length === 0) {
    return { synced: 0, failed: 0, online: true };
  }

  const eventIds = pendingEvents.map((event) => event.id);

  await Promise.all(eventIds.map(markSyncing));

  try {
    const acknowledgement = await sendEventsBatch(
      pendingEvents.map((event) => ({
        ...event,
        syncStatus: SYNC_STATUS.SYNCING
      }))
    );

    await database.transaction("rw", database.events, database.syncQueue, async () => {
      await Promise.all(
        eventIds.map(async (eventId) => {
          await database.syncQueue.update(eventId, { syncStatus: SYNC_STATUS.SYNCED });
        })
      );
    });

    return {
      synced: eventIds.length,
      failed: 0,
      online: true,
      acknowledgement
    };
  } catch (error) {
    await Promise.all(eventIds.map(markFailed));

    return {
      synced: 0,
      failed: eventIds.length,
      online: true,
      error: error.message
    };
  }
}

export const syncService = {
  syncPendingEvents,
  sendEventsBatch
};
