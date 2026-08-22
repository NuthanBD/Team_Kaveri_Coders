import { database } from "./database";
import { TABLE_BY_ENTITY_TYPE } from "../utils/constants";

function createRepository(tableName) {
  const table = database.table(tableName);

  return {
    async create(record) {
      await table.put(record);
      return record;
    },

    async getById(id) {
      return table.get(id);
    },

    async getAll() {
      return table.toArray();
    },

    async update(id, changes) {
      await table.update(id, changes);
      return table.get(id);
    },

    async delete(id) {
      await table.delete(id);
      return { id };
    },

    async clear() {
      await table.clear();
      return { cleared: true };
    }
  };
}

export const incidentRepository = createRepository("incidents");
export const shelterRepository = createRepository("shelters");
export const victimRepository = createRepository("victims");
export const rescueRequestRepository = createRepository("rescueRequests");
export const rescueUnitRepository = createRepository("rescueUnits");
export const missingPersonRepository = createRepository("missingPersons");
export const supplyRepository = createRepository("supplies");
export const eventRepository = createRepository("events");
export const syncQueueRepository = createRepository("syncQueue");

export const repositories = {
  incident: incidentRepository,
  shelter: shelterRepository,
  victim: victimRepository,
  rescueRequest: rescueRequestRepository,
  rescueUnit: rescueUnitRepository,
  missingPerson: missingPersonRepository,
  supply: supplyRepository,
  event: eventRepository,
  syncQueue: syncQueueRepository
};

export function getRepositoryByEntityType(entityType) {
  const tableName = TABLE_BY_ENTITY_TYPE[entityType];
  const repository = repositories[entityType];

  if (!tableName || !repository) {
    throw new Error(`Unsupported entity type: ${entityType}`);
  }

  return repository;
}
