import { useEffect, useState } from "react";
import { Activity } from "lucide-react";
import { MapContainer, Marker, Popup, TileLayer } from "react-leaflet";
import { useNavigate } from "react-router-dom";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import StatusBadge from "../components/StatusBadge";
import { incidents, stats } from "../data/demoData";
import { getDashboardStats, getIncidents } from "../services/api";

const markerIcon = new L.Icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

export default function Dashboard() {
  const navigate = useNavigate();
  const [liveIncidents, setLiveIncidents] = useState(incidents);
  const [liveStats, setLiveStats] = useState(null);

  useEffect(() => {
    getIncidents().then(setLiveIncidents);
    getDashboardStats().then(setLiveStats).catch(() => setLiveStats(null));
  }, []);

  return (
    <section className="p-8">
      <div className="mb-8">
        <p className="mb-2 text-sm text-red-400">LIVE OPERATIONS</p>
        <h1 className="text-3xl font-bold tracking-tight">
          Emergency Overview
        </h1>
        <p className="mt-2 text-sm text-white/40">
          Real-time situational awareness for emergency response teams.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          const valueByLabel = {
            "Active Incidents": liveStats?.incidents,
            "Rescue Requests": liveStats?.rescueRequests,
            "Missing Persons": liveStats?.missingPersons,
            "Active Shelters": liveStats?.shelters,
          };
          const liveValue = valueByLabel[stat.label];

          return (
            <button
              key={stat.label}
              className="rounded-2xl border border-white/10 bg-white/[0.025] p-5 text-left transition hover:border-white/20 hover:bg-white/[0.04]"
              onClick={() => navigate(stat.path)}
              type="button"
            >
              <div className="flex items-center justify-between">
                <div className="rounded-xl bg-red-500/10 p-3 text-red-400">
                  <Icon size={20} />
                </div>

                <Activity size={16} className="text-emerald-400" />
              </div>

              <p className="mt-5 text-sm text-white/40">{stat.label}</p>

              <div className="mt-1 flex items-end justify-between">
                <p className="text-3xl font-bold">{liveValue ?? stat.value}</p>
                <p className="text-xs text-white/40">{stat.change}</p>
              </div>
            </button>
          );
        })}
      </div>

      {liveStats && (
        <div className="mt-4 grid gap-3 text-sm sm:grid-cols-2 xl:grid-cols-5">
          <Metric label="High-risk areas" value={liveStats.highRisk} />
          <Metric label="Shelter occupancy" value={`${liveStats.shelterOccupied}/${liveStats.shelterCapacity}`} />
          <Metric label="Food allocations" value={liveStats.foodAllocations} />
          <Metric label="Pending deliveries" value={liveStats.pendingDeliveries} />
          <Metric label="Donations" value={`₹${Number(liveStats.donations).toLocaleString()}`} />
        </div>
      )}

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.025]">
          <div className="flex items-center justify-between border-b border-white/10 p-5">
            <div>
              <h3 className="font-semibold">Live Incident Map</h3>
              <p className="mt-1 text-xs text-white/35">
                Current emergency activity
              </p>
            </div>

            <span className="flex items-center gap-2 text-xs text-emerald-400">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
              Live
            </span>
          </div>

          <div className="relative h-[380px] w-full">
            <MapContainer
              center={[15.8497, 74.4977]}
              zoom={12}
              scrollWheelZoom={false}
              className="h-full w-full"
            >
              <TileLayer
                attribution='&copy; OpenStreetMap contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              {liveIncidents.map((incident) => (
                <Marker
                  key={incident.id}
                  position={[incident.lat, incident.lng]}
                  icon={markerIcon}
                >
                  <Popup>
                    <strong>{incident.type}</strong>
                    <br />
                    {incident.location}
                    <br />
                    Severity: {incident.severity}
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
            <div className="absolute bottom-5 left-5 rounded-xl border border-white/10 bg-black/50 px-4 py-3 backdrop-blur">
              <p className="text-xs text-white/40">Coverage Area</p>
              <p className="mt-1 text-sm font-medium">Belagavi District</p>
            </div>
            <button
              className="absolute bottom-5 right-5 rounded-xl border border-red-400/20 bg-red-500/90 px-4 py-3 text-sm font-medium text-white shadow-lg"
              onClick={() => navigate("/map")}
              type="button"
            >
              Open Live Map
            </button>
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.025]">
          <div className="border-b border-white/10 p-5">
            <h3 className="font-semibold">Recent Incidents</h3>
            <p className="mt-1 text-xs text-white/35">
              Latest reported emergencies
            </p>
          </div>

          <div className="divide-y divide-white/10">
            {liveIncidents.map((incident) => (
              <button
                key={incident.location}
                className="block w-full p-5 text-left transition hover:bg-white/[0.025]"
                onClick={() => navigate("/incidents")}
                type="button"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-medium">{incident.type}</p>
                    <p className="mt-1 text-sm text-white/40">
                      {incident.location}
                    </p>
                  </div>

                  <StatusBadge>{incident.severity}</StatusBadge>
                </div>

                <p className="mt-3 text-xs text-white/25">{incident.time}</p>
              </button>
            ))}
          </div>

          <button
            className="m-5 w-[calc(100%-40px)] rounded-xl border border-white/10 py-3 text-sm text-white/60 transition hover:bg-white/5 hover:text-white"
            onClick={() => navigate("/incidents")}
            type="button"
          >
            View all incidents
          </button>
        </div>
      </div>
    </section>
  );
}

function Metric({ label, value }) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.025] px-4 py-3">
      <p className="text-xs text-white/40">{label}</p>
      <p className="mt-1 font-semibold">{value}</p>
    </div>
  );
}
