import StatusBadge from "../components/StatusBadge";
import { missingPersons } from "../data/demoData";

export default function MissingPersons() {
  return (
    <section className="p-8">
      <div className="mb-8">
        <p className="mb-2 text-sm text-red-400">SEARCH COORDINATION</p>
        <h1 className="text-3xl font-bold tracking-tight">Missing Persons</h1>
        <p className="mt-2 text-sm text-white/40">
          Active tracing records and recent updates from field teams.
        </p>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        {missingPersons.map((person) => (
          <article
            key={person.id}
            className="rounded-2xl border border-white/10 bg-white/[0.025] p-5 transition hover:border-white/20 hover:bg-white/[0.04]"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="font-semibold">{person.name}</h3>
                <p className="mt-1 text-sm text-white/40">Age {person.age}</p>
              </div>
              <StatusBadge>{person.status}</StatusBadge>
            </div>

            <div className="mt-6 space-y-3 text-sm">
              <div>
                <p className="text-xs uppercase tracking-wider text-white/30">
                  Last seen
                </p>
                <p className="mt-1 text-white/70">{person.lastSeen}</p>
              </div>

              <div>
                <p className="text-xs uppercase tracking-wider text-white/30">
                  Reported
                </p>
                <p className="mt-1 text-white/70">{person.reported}</p>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
