# RELAY Member 4 Offline Infrastructure

## 1. Purpose

Member 4 provides reusable offline-first infrastructure for RELAY: IndexedDB storage, repositories, mutation events, sync queueing, tamper-evident ledger checks, QR relay, network status, and PWA app-shell support.

## 2. Architecture

React/Vite loads a developer demo, while other members import public services from `src/index.js`. Mutations go through `offlineService`, which writes local records, creates Events, and enqueues them for sync. `syncService` owns backend communication. `eventService` owns audit Events and queue state. `relayService` owns QR store-and-forward packets.

## 3. Folder Structure

```text
client/
  src/
    db/
      database.js
      repositories.js
    services/
      offlineService.js
      syncService.js
      eventService.js
      relayService.js
      networkService.js
    utils/
      hash.js
      idGenerator.js
      constants.js
    hooks/
      useNetworkStatus.js
    demo/
      OfflineDemo.jsx
    main.jsx
  vite.config.js
  package.json
  README_MEMBER4.md
```

## 4. Public APIs

```js
import {
  database,
  repositories,
  offlineService,
  syncService,
  eventService,
  relayService,
  networkService,
  useNetworkStatus
} from "./src";
```

Example:

```js
await offlineService.createEntity({
  entityType: "incident",
  entityId: "INC-001",
  eventType: "INCIDENT_REPORTED",
  data
});
```

## 5. Offline Workflow

1. Component calls `offlineService.createEntity`, `updateEntity`, or `deleteEntity`.
2. The service creates an Event first.
3. Entity data is stored in IndexedDB.
4. Event is retained in `events` and copied into `syncQueue` with `syncStatus: "pending"`.

## 6. Sync Workflow

1. `syncService.syncPendingEvents()` checks `networkService.isOnline()`.
2. Pending or failed queue entries are marked `syncing`.
3. A JSON batch is posted to `POST /api/sync`.
4. Acknowledged queue entries are marked `synced`; request failures are marked `failed`.

## 7. Hash Chain Workflow

Each Event includes `previousHash` from the prior local Event. `generateEventHash()` uses deterministic JSON serialization and Web Crypto SHA-256. `verifyLedgerIntegrity()` checks hash validity and previous-hash linkage and returns `{ valid: true }` or `{ valid: false, brokenEventId }`.

## 8. QR Relay Workflow

`relayService.createRelayPacket()` collects pending Events into:

```js
{
  version: 1,
  deviceId: "R-001",
  createdAt: "...",
  events: []
}
```

Use `serializeRelayPacket()` for transport, `generateRelayQRCode()` for QR image data, and `importRelayPacket()` to validate and store incoming Events. Duplicate Events are ignored.

## 9. Integration Instructions

Member 1, Member 2, and Member 3 should not call IndexedDB directly. Use `offlineService` for all Incident, Shelter, Victim Group, Rescue Request, Rescue Unit, Missing Person, and Supply mutations. Use exact RELAY terminology, ISO UTC `timestamp`, and location objects shaped as `{ latitude, longitude }`.

Member 2 can replace or proxy the configured `/api/sync` backend endpoint without changing the local mutation API.

## 10. Test Checklist

- Create Incident while Offline: use demo button, then inspect `incidents`, `events`, and `syncQueue`.
- Refresh application: IndexedDB records remain.
- Restore Online: click `Simulate Online`, then `Sync Pending Events`.
- Modify stored Event manually: run `Verify Ledger`; it should fail.
- Generate QR relay: packet contains pending Events.
- Import QR packet: call `relayService.importRelayPacket(serializedPacket)`; valid Events are restored and duplicates ignored.
