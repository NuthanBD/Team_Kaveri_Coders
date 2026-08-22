import {
  incidents,
  missingPersons,
  rescueRequests,
  shelters,
} from "../data/demoData";

function includesQuery(values, query) {
  const normalizedQuery = query.trim().toLowerCase();

  return values
    .filter((value) => value !== undefined && value !== null)
    .some((value) => String(value).toLowerCase().includes(normalizedQuery));
}

export function getSearchResults(query, role) {
  const trimmedQuery = query.trim();

  if (!trimmedQuery) {
    return [];
  }

  const results = [
    ...incidents
      .filter((incident) =>
        includesQuery(
          [
            incident.type,
            incident.location,
            incident.severity,
            incident.time,
          ],
          trimmedQuery,
        ),
      )
      .map((incident) => ({
        id: `incident-${incident.id}`,
        label: incident.type,
        meta: `${incident.location} · ${incident.severity}`,
        category: "Incident",
        path: "/incidents",
      })),
    ...missingPersons
      .filter((person) =>
        includesQuery(
          [person.name, person.age, person.lastSeen, person.status],
          trimmedQuery,
        ),
      )
      .map((person) => ({
        id: `missing-${person.id}`,
        label: person.name,
        meta: `${person.lastSeen} · ${person.status}`,
        category: "Missing Person",
        path: "/missing-persons",
      })),
    ...rescueRequests
      .filter((request) =>
        includesQuery(
          [
            request.requester,
            request.need,
            request.priority,
            request.people,
            request.eta,
            request.assignedTo,
          ],
          trimmedQuery,
        ),
      )
      .map((request) => ({
        id: `rescue-${request.id}`,
        label: request.requester,
        meta: `${request.need} · ${request.priority}`,
        category: "Rescue Request",
        path: "/rescue-requests",
      })),
    ...shelters
      .filter((shelter) =>
        includesQuery(
          [shelter.name, shelter.area, shelter.status, shelter.capacity],
          trimmedQuery,
        ),
      )
      .map((shelter) => ({
        id: `shelter-${shelter.id}`,
        label: shelter.name,
        meta: `${shelter.area} · ${shelter.status}`,
        category: "Shelter",
        path: "/shelters",
      })),
  ];

  if (role === "ADMIN" && includesQuery(["users", "rescuers", "management"], trimmedQuery)) {
    results.push({
      id: "admin-users",
      label: "Rescuer Management",
      meta: "Admin operational controls",
      category: "Admin",
      path: "/admin/users",
    });
  }

  return results;
}
