CREATE TABLE IF NOT EXISTS incidents (
  id TEXT PRIMARY KEY,
  type TEXT NOT NULL,
  latitude REAL NOT NULL CHECK (latitude >= -90 AND latitude <= 90),
  longitude REAL NOT NULL CHECK (longitude >= -180 AND longitude <= 180),
  severity INTEGER NOT NULL CHECK (severity >= 0 AND severity <= 100),
  hashtag TEXT,
  description TEXT NOT NULL,
  reporter_id TEXT NOT NULL,
  timestamp TEXT NOT NULL,
  risk_score INTEGER NOT NULL CHECK (risk_score >= 0 AND risk_score <= 100),
  status TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS shelters (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  latitude REAL NOT NULL CHECK (latitude >= -90 AND latitude <= 90),
  longitude REAL NOT NULL CHECK (longitude >= -180 AND longitude <= 180),
  capacity INTEGER NOT NULL CHECK (capacity >= 0),
  occupied INTEGER NOT NULL DEFAULT 0 CHECK (occupied >= 0),
  food_available INTEGER NOT NULL DEFAULT 0 CHECK (food_available >= 0),
  water_available INTEGER NOT NULL DEFAULT 0 CHECK (water_available IN (0, 1)),
  medical_available INTEGER NOT NULL DEFAULT 0 CHECK (medical_available IN (0, 1)),
  status TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS victims (
  id TEXT PRIMARY KEY,
  latitude REAL NOT NULL CHECK (latitude >= -90 AND latitude <= 90),
  longitude REAL NOT NULL CHECK (longitude >= -180 AND longitude <= 180),
  people_count INTEGER NOT NULL CHECK (people_count > 0),
  medical_priority TEXT NOT NULL,
  cannot_travel INTEGER NOT NULL DEFAULT 0 CHECK (cannot_travel IN (0, 1)),
  assigned_shelter_id TEXT,
  FOREIGN KEY (assigned_shelter_id) REFERENCES shelters(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS rescue_units (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  latitude REAL NOT NULL CHECK (latitude >= -90 AND latitude <= 90),
  longitude REAL NOT NULL CHECK (longitude >= -180 AND longitude <= 180),
  available INTEGER NOT NULL DEFAULT 1 CHECK (available IN (0, 1))
);

CREATE TABLE IF NOT EXISTS rescue_requests (
  id TEXT PRIMARY KEY,
  latitude REAL NOT NULL CHECK (latitude >= -90 AND latitude <= 90),
  longitude REAL NOT NULL CHECK (longitude >= -180 AND longitude <= 180),
  severity INTEGER NOT NULL CHECK (severity >= 0 AND severity <= 100),
  victim_count INTEGER NOT NULL CHECK (victim_count > 0),
  type TEXT NOT NULL,
  cannot_travel INTEGER NOT NULL DEFAULT 0 CHECK (cannot_travel IN (0, 1)),
  status TEXT NOT NULL,
  assigned_rescue_unit_id TEXT,
  timestamp TEXT NOT NULL,
  FOREIGN KEY (assigned_rescue_unit_id) REFERENCES rescue_units(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS missing_persons (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  age INTEGER NOT NULL CHECK (age >= 0),
  description TEXT NOT NULL,
  last_seen_latitude REAL NOT NULL CHECK (last_seen_latitude >= -90 AND last_seen_latitude <= 90),
  last_seen_longitude REAL NOT NULL CHECK (last_seen_longitude >= -180 AND last_seen_longitude <= 180),
  photo TEXT,
  status TEXT NOT NULL,
  timestamp TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS supplies (
  id TEXT PRIMARY KEY,
  shelter_id TEXT NOT NULL,
  type TEXT NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  status TEXT NOT NULL,
  timestamp TEXT NOT NULL,
  FOREIGN KEY (shelter_id) REFERENCES shelters(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS events (
  id TEXT PRIMARY KEY,
  event_type TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  payload TEXT NOT NULL DEFAULT '{}',
  device_id TEXT NOT NULL,
  timestamp TEXT NOT NULL,
  previous_hash TEXT,
  hash TEXT,
  sync_status TEXT NOT NULL
);
