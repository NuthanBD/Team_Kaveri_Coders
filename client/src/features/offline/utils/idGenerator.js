import { ID_PREFIXES } from "./constants";

const padSequence = (value) => String(value).padStart(3, "0");

export function formatId(prefix, sequence) {
  return `${prefix}-${padSequence(sequence)}`;
}

export async function generateNextId(table, prefix) {
  const count = await table.count();
  return formatId(prefix, count + 1);
}

export async function generateEntityId(entityType, repositories) {
  const repository = repositories[entityType];
  const prefix = ID_PREFIXES[entityType];

  if (!repository || !prefix) {
    throw new Error(`Unsupported entity type: ${entityType}`);
  }

  const records = await repository.getAll();
  return formatId(prefix, records.length + 1);
}

export function generateDeviceId(sequence = 1) {
  return formatId(ID_PREFIXES.device, sequence);
}
