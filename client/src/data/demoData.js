import { AlertTriangle, HeartHandshake, Home, Users } from "lucide-react";

export const stats = [
  {
    label: "Active Incidents",
    value: "24",
    change: "+6 today",
    icon: AlertTriangle,
    path: "/incidents",
  },
  {
    label: "Rescue Requests",
    value: "18",
    change: "7 critical",
    icon: HeartHandshake,
    path: "/rescue-requests",
  },
  {
    label: "Missing Persons",
    value: "31",
    change: "12 found",
    icon: Users,
    path: "/missing-persons",
  },
  {
    label: "Active Shelters",
    value: "9",
    change: "642 capacity",
    icon: Home,
    path: "/shelters",
  },
];

export const incidents = [
  {
    id: 1,
    type: "Flood",
    location: "Khanapur Road",
    severity: "Critical",
    time: "12 min ago",
    lat: 15.8497,
    lng: 74.4977,
  },
  {
    id: 2,
    type: "Landslide",
    location: "Belagavi-Goa Highway",
    severity: "High",
    time: "28 min ago",
    lat: 15.8605,
    lng: 74.5089,
  },
  {
    id: 3,
    type: "Road Block",
    location: "Tilakwadi",
    severity: "Medium",
    time: "41 min ago",
    lat: 15.854,
    lng: 74.504,
  },
];

export const missingPersons = [
  {
    id: 1,
    name: "Anika Patil",
    age: 16,
    lastSeen: "Vadgaon relief checkpoint",
    status: "Open",
    reported: "34 min ago",
  },
  {
    id: 2,
    name: "Ramesh Kulkarni",
    age: 68,
    lastSeen: "Khanapur Road",
    status: "In Progress",
    reported: "1 hr ago",
  },
  {
    id: 3,
    name: "Farah Shaikh",
    age: 29,
    lastSeen: "Tilakwadi market",
    status: "Found",
    reported: "2 hrs ago",
  },
];

export const rescueRequests = [
  {
    id: 1,
    requester: "Sanjay Colony Block C",
    need: "Evacuation support",
    priority: "Critical",
    people: 12,
    eta: "8 min",
    assignedTo: "North Field Unit",
  },
  {
    id: 2,
    requester: "Belagavi-Goa Highway",
    need: "Medical transport",
    priority: "High",
    people: 3,
    eta: "14 min",
    assignedTo: "Highway Response Team",
  },
  {
    id: 3,
    requester: "Tilakwadi",
    need: "Food and water",
    priority: "Medium",
    people: 25,
    eta: "22 min",
    assignedTo: "Supply Team",
  },
];

export const shelters = [
  {
    id: 1,
    name: "KLE Community Hall",
    area: "Nehru Nagar",
    status: "Available",
    capacity: 180,
    occupied: 96,
  },
  {
    id: 2,
    name: "Govt High School Camp",
    area: "Tilakwadi",
    status: "Available",
    capacity: 220,
    occupied: 141,
  },
  {
    id: 3,
    name: "Khanapur Relief Center",
    area: "Khanapur Road",
    status: "Full",
    capacity: 120,
    occupied: 120,
  },
];
