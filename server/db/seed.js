const { calculateRiskScore } = require("../algorithms/risk");
const { calculateShelterStatus } = require("../services/shelterService");
const { db } = require("./database");

const shelters = [
  {
    id: "S-001",
    name: "Community Hall A",
    latitude: 15.85,
    longitude: 74.51,
    capacity: 100,
    occupied: 95,
    foodAvailable: 40,
    waterAvailable: 1,
    medicalAvailable: 0
  },
  {
    id: "S-002",
    name: "School B",
    latitude: 15.87,
    longitude: 74.53,
    capacity: 150,
    occupied: 60,
    foodAvailable: 250,
    waterAvailable: 1,
    medicalAvailable: 1
  },
  {
    id: "S-003",
    name: "Relief Centre C",
    latitude: 15.86,
    longitude: 74.52,
    capacity: 200,
    occupied: 110,
    foodAvailable: 180,
    waterAvailable: 1,
    medicalAvailable: 1
  },
  {
    id: "S-004",
    name: "Temple Hall D",
    latitude: 15.855,
    longitude: 74.515,
    capacity: 80,
    occupied: 30,
    foodAvailable: 100,
    waterAvailable: 1,
    medicalAvailable: 0
  }
];

const incidents = [
  {
    id: "INC-001",
    type: "flood",
    latitude: 15.845,
    longitude: 74.498,
    severity: 85,
    hashtag: "#FloodedRoad",
    description: "Road completely flooded",
    reporterId: "R-001",
    timestamp: "2026-08-22T11:30:00Z"
  },
  {
    id: "INC-002",
    type: "flood",
    latitude: 15.848,
    longitude: 74.501,
    severity: 85,
    hashtag: "#FloodedRoad",
    description: "Floodwater blocking the main road",
    reporterId: "R-002",
    timestamp: "2026-08-22T11:35:00Z"
  },
  {
    id: "INC-003",
    type: "bridge_blocked",
    latitude: 15.852,
    longitude: 74.506,
    severity: 100,
    hashtag: "#BridgeBlocked",
    description: "Bridge blocked by debris",
    reporterId: "R-003",
    timestamp: "2026-08-22T11:40:00Z"
  },
  {
    id: "INC-004",
    type: "medical_emergency",
    latitude: 15.854,
    longitude: 74.509,
    severity: 100,
    hashtag: "#MedicalEmergency",
    description: "Multiple people require urgent medical assistance",
    reporterId: "R-004",
    timestamp: "2026-08-22T11:45:00Z"
  },
  {
    id: "INC-005",
    type: "flood",
    latitude: 15.849,
    longitude: 74.504,
    severity: 85,
    hashtag: "#FloodedRoad",
    description: "Floodwater spreading toward nearby homes",
    reporterId: "R-005",
    timestamp: "2026-08-22T11:50:00Z"
  }
];

const victims = [
  {
    id: "V-001",
    latitude: 15.842,
    longitude: 74.503,
    peopleCount: 20,
    medicalPriority: "medium",
    cannotTravel: 0,
    assignedShelterId: null
  }
];

function calculateIncidentRisk(incident, insertedIncidents) {
  const relatedIncidents = insertedIncidents.filter(
    (insertedIncident) => insertedIncident.hashtag === incident.hashtag
  );
  const reporters = new Set(relatedIncidents.map((relatedIncident) => relatedIncident.reporterId));
  reporters.add(incident.reporterId);

  return calculateRiskScore({
    severity: incident.severity,
    frequency: Math.min(100, (relatedIncidents.length + 1) * 25),
    recency: 100,
    corroboration: Math.min(100, reporters.size * 25)
  }).score;
}

const seed = db.transaction(() => {
  db.prepare("DELETE FROM victims").run();
  db.prepare("DELETE FROM incidents").run();
  db.prepare("DELETE FROM shelters").run();

  const insertShelter = db.prepare(`
    INSERT INTO shelters (
      id, name, latitude, longitude, capacity, occupied, food_available,
      water_available, medical_available, status
    )
    VALUES (
      @id, @name, @latitude, @longitude, @capacity, @occupied, @foodAvailable,
      @waterAvailable, @medicalAvailable, @status
    )
  `);
  for (const shelter of shelters) {
    insertShelter.run({
      ...shelter,
      status: calculateShelterStatus(shelter.occupied, shelter.capacity)
    });
  }

  const insertIncident = db.prepare(`
    INSERT INTO incidents (
      id, type, latitude, longitude, severity, hashtag, description,
      reporter_id, timestamp, risk_score, status
    )
    VALUES (
      @id, @type, @latitude, @longitude, @severity, @hashtag, @description,
      @reporterId, @timestamp, @riskScore, 'reported'
    )
  `);
  const insertedIncidents = [];
  for (const incident of incidents) {
    insertIncident.run({
      ...incident,
      riskScore: calculateIncidentRisk(incident, insertedIncidents)
    });
    insertedIncidents.push(incident);
  }

  const insertVictim = db.prepare(`
    INSERT INTO victims (
      id, latitude, longitude, people_count, medical_priority,
      cannot_travel, assigned_shelter_id
    )
    VALUES (
      @id, @latitude, @longitude, @peopleCount, @medicalPriority,
      @cannotTravel, @assignedShelterId
    )
  `);
  for (const victim of victims) {
    insertVictim.run(victim);
  }
});

try {
  seed();
  const counts = {
    incidents: db.prepare("SELECT COUNT(*) AS count FROM incidents").get().count,
    shelters: db.prepare("SELECT COUNT(*) AS count FROM shelters").get().count,
    victims: db.prepare("SELECT COUNT(*) AS count FROM victims").get().count
  };
  const statusSummary = db.prepare("SELECT id, status FROM shelters ORDER BY id").all();
  const riskSummary = db.prepare("SELECT id, risk_score AS riskScore FROM incidents ORDER BY id").all();
  console.log(JSON.stringify({ ...counts, statuses: statusSummary, riskScores: riskSummary }));
} finally {
  db.close();
}