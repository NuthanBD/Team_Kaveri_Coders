import Dexie from "dexie";
import { DATABASE_NAME } from "../utils/constants";

export const database = new Dexie(DATABASE_NAME);

database.version(1).stores({
  incidents: "id, timestamp, syncStatus",
  shelters: "id, status, timestamp, syncStatus",
  victims: "id, timestamp, syncStatus",
  rescueRequests: "id, timestamp, syncStatus",
  rescueUnits: "id, timestamp, syncStatus",
  missingPersons: "id, timestamp, syncStatus",
  supplies: "id, timestamp, syncStatus",
  events: "id, eventType, entityType, entityId, timestamp, previousHash, hash, syncStatus",
  syncQueue: "id, eventType, entityType, entityId, timestamp, syncStatus"
});

export default database;
