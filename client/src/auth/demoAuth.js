const USERS_KEY = "relay_demo_users";
const SESSION_KEY = "relay_demo_session";

const seededUsers = [
  {
    id: "admin-1",
    name: "Relief Command",
    email: "admin@relay.local",
    password: "Admin@123",
    role: "ADMIN",
  },
  {
    id: "rescuer-1",
    name: "Rescue Team",
    email: "rescuer@relay.local",
    password: "Rescue@123",
    role: "RESCUER",
  },
];

function readJson(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

export function getUsers() {
  const stored = readJson(USERS_KEY, null);

  if (stored?.length) {
    return stored;
  }

  writeJson(USERS_KEY, seededUsers);
  return seededUsers;
}

export function getSession() {
  return readJson(SESSION_KEY, null);
}

export function loginUser(email, password) {
  const normalizedEmail = email.trim().toLowerCase();
  const user = getUsers().find(
    (candidate) => candidate.email.toLowerCase() === normalizedEmail,
  );

  if (!user || user.password !== password) {
    throw new Error("Invalid email or password.");
  }

  const session = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };

  writeJson(SESSION_KEY, session);
  return session;
}

export function registerRescuer({ name, email, password }) {
  return registerLocalAccount({ name, email, password, role: "RESCUER" });
}

export function registerLocalAccount({ name, email, password, role = "USER" }) {
  const users = getUsers();
  const normalizedEmail = email.trim().toLowerCase();

  if (users.some((user) => user.email.toLowerCase() === normalizedEmail)) {
    throw new Error("An account already exists for this email.");
  }

  const user = {
    id: `rescuer-${Date.now()}`,
    name: name.trim(),
    email: normalizedEmail,
    password,
    role,
  };

  writeJson(USERS_KEY, [...users, user]);

  return loginUser(normalizedEmail, password);
}

export function logoutUser() {
  localStorage.removeItem(SESSION_KEY);
}
