const fs = require("fs");
const path = require("path");
const Database = require("better-sqlite3");

const dbPath = process.env.RELAY_DB_PATH || path.join(__dirname, "relay.sqlite");
const schemaPath = path.join(__dirname, "schema.sql");

const db = new Database(dbPath);
db.pragma("foreign_keys = ON");
db.exec(fs.readFileSync(schemaPath, "utf8"));

module.exports = {
  db,
  dbPath
};
