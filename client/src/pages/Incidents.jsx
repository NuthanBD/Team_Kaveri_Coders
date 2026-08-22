import StatusBadge from "../components/StatusBadge";
import { incidents } from "../data/demoData";

export default function Incidents() {
  return (
    <section className="p-8">
      <div className="mb-8">
        <p className="mb-2 text-sm text-red-400">INCIDENT COMMAND</p>
        <h1 className="text-3xl font-bold tracking-tight">Incidents</h1>
        <p className="mt-2 text-sm text-white/40">
          Reported emergencies sorted by response priority.
        </p>
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/[0.025]">
        <div className="grid grid-cols-[1fr_1fr_auto_auto] gap-4 border-b border-white/10 p-5 text-xs uppercase tracking-wider text-white/35">
          <span>Type</span>
          <span>Location</span>
          <span>Severity</span>
          <span>Reported</span>
        </div>

        <div className="divide-y divide-white/10">
          {incidents.map((incident) => (
            <div
              key={incident.id}
              className="grid grid-cols-[1fr_1fr_auto_auto] items-center gap-4 p-5 transition hover:bg-white/[0.025]"
            >
              <p className="font-medium">{incident.type}</p>
              <p className="text-sm text-white/45">{incident.location}</p>
              <StatusBadge>{incident.severity}</StatusBadge>
              <p className="text-xs text-white/35">{incident.time}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
