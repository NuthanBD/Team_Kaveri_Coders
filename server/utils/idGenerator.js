const ENTITY_IDS = Object.freeze({
  incident: { table: "incidents", prefix: "INC" },
  shelter: { table: "shelters", prefix: "S" },
  victim: { table: "victims", prefix: "V" },
  rescueRequest: { table: "rescue_requests", prefix: "RR" },
  rescueUnit: { table: "rescue_units", prefix: "RU" },
  missingPerson: { table: "missing_persons", prefix: "MP" },
  supply: { table: "supplies", prefix: "SUP" },
  event: { table: "events", prefix: "EV" }
});

function generateId(db, entityName) {
  const config = ENTITY_IDS[entityName];
  if (!config) {
    throw new Error(`Unknown entity name: ${entityName}`);
  }

  const rows = db.prepare(`SELECT id FROM ${config.table} WHERE id LIKE ?`).all(`${config.prefix}-%`);
  const highest = rows.reduce((max, row) => {
    const suffix = Number.parseInt(String(row.id).replace(`${config.prefix}-`, ""), 10);
    return Number.isFinite(suffix) && suffix > max ? suffix : max;
  }, 0);

  return `${config.prefix}-${String(highest + 1).padStart(3, "0")}`;
}

module.exports = {
  generateId
};
