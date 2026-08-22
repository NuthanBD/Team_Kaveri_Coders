import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { incidents } from "../data/demoData";
import { getIncidents } from "../services/api";

const markerIcon = new L.Icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

export default function Map() {
  const [liveIncidents, setLiveIncidents] = useState(incidents);

  useEffect(() => {
    getIncidents().then(setLiveIncidents);
  }, []);

  return (
    <div className="h-full min-h-screen bg-[#080b12] p-6 text-white">
      <div className="mb-6">
        <p className="text-sm uppercase tracking-widest text-red-400">
          Emergency Operations
        </p>
        <h1 className="text-3xl font-bold">Live Map</h1>
        <p className="mt-1 text-gray-400">
          Real-time emergency incidents across Belagavi District.
        </p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-white/10">
        <MapContainer
          center={[15.8497, 74.4977]}
          zoom={12}
          scrollWheelZoom={true}
          className="h-[650px] w-full"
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
      </div>
    </div>
  );
}
