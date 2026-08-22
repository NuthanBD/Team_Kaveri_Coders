import StatusBadge from "../components/StatusBadge";
import { shelters } from "../data/demoData";
import { getOccupancyPercent } from "../utils/risk";

export default function Shelters() {
  return (
    <section className="p-8">
      <div className="mb-8">
        <p className="mb-2 text-sm text-red-400">RELIEF NETWORK</p>
        <h1 className="text-3xl font-bold tracking-tight">Shelters</h1>
        <p className="mt-2 text-sm text-white/40">
          Live capacity and intake status for district relief centers.
        </p>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        {shelters.map((shelter) => {
          const occupancy = getOccupancyPercent(
            shelter.occupied,
            shelter.capacity,
          );

          return (
            <article
              key={shelter.id}
              className="rounded-2xl border border-white/10 bg-white/[0.025] p-5 transition hover:border-white/20 hover:bg-white/[0.04]"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="font-semibold">{shelter.name}</h3>
                  <p className="mt-1 text-sm text-white/40">{shelter.area}</p>
                </div>
                <StatusBadge>{shelter.status}</StatusBadge>
              </div>

              <div className="mt-6">
                <div className="flex items-end justify-between">
                  <p className="text-sm text-white/40">Occupancy</p>
                  <p className="text-sm font-medium">
                    {shelter.occupied}/{shelter.capacity}
                  </p>
                </div>

                <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
                  <div
                    className={`h-full rounded-full ${
                      occupancy >= 100 ? "bg-red-500" : "bg-emerald-400"
                    }`}
                    style={{ width: `${occupancy}%` }}
                  />
                </div>

                <p className="mt-2 text-xs text-white/35">
                  {occupancy}% capacity used
                </p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
