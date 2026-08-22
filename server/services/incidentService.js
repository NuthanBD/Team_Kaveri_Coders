const { calculateHashtagPriority } = require("../algorithms/hashtagPriority");
const { calculateRiskScore, normalizeSeverity } = require("../algorithms/risk");
const { db } = require("../db/database");
const { DEFAULT_STATUS, STATUS } = require("../utils/constants");
const { generateId } = require("../utils/idGenerator");

function rowToIncident(row) {
  return {
    id: row.id,
    type: row.type,
    latitude: row.latitude,
    longitude: row.longitude,
    severity: row.severity,
    hashtag: row.hashtag,
    description: row.description,
    reporterId: row.reporter_id,
    timestamp: row.timestamp,
    riskScore: row.risk_score,
    status: row.status
  };
}

function listIncidents() {
  return db.prepare("SELECT * FROM incidents ORDER BY timestamp DESC, id DESC").all().map(rowToIncident);
}

function getHashtagPriorities() {
  return calculateHashtagPriority(listIncidents());
}

function deriveRiskInputs({ hashtag, reporterId }) {
  const relatedRows = hashtag
    ? db.prepare("SELECT reporter_id FROM incidents WHERE hashtag = ?").all(hashtag)
    : [];
  const uniqueReporters = new Set(relatedRows.map((row) => row.reporter_id));
  uniqueReporters.add(reporterId);

  return {
    frequency: Math.min(100, (relatedRows.length + 1) * 25),
    recency: 100,
    corroboration: Math.min(100, uniqueReporters.size * 25)
  };
}

function createIncident(payload) {
  const severity = normalizeSeverity(payload.severity);
  const riskInputs = deriveRiskInputs({
    hashtag: payload.hashtag || null,
    reporterId: payload.reporterId
  });
  const risk = calculateRiskScore({ severity, ...riskInputs });
  const incident = {
    id: generateId(db, "incident"),
    type: payload.type.trim(),
    latitude: Number(payload.latitude),
    longitude: Number(payload.longitude),
    severity,
    hashtag: payload.hashtag ? payload.hashtag.trim() : null,
    description: payload.description.trim(),
    reporterId: payload.reporterId.trim(),
    timestamp: payload.timestamp || new Date().toISOString(),
    riskScore: risk.score,
    status: payload.status || DEFAULT_STATUS.incident
  };

  db.prepare(`
    INSERT INTO incidents (
      id, type, latitude, longitude, severity, hashtag, description,
      reporter_id, timestamp, risk_score, status
    )
    VALUES (
      @id, @type, @latitude, @longitude, @severity, @hashtag, @description,
      @reporterId, @timestamp, @riskScore, @status
    )
  `).run(incident);

  return incident;
}

function isValidIncidentStatus(status) {
  return STATUS.incident.includes(status);
}

module.exports = {
  createIncident,
  getHashtagPriorities,
  isValidIncidentStatus,
  listIncidents
};
