import StatusBadge from "../components/StatusBadge";
import { rescueRequests } from "../data/demoData";

export default function RescueRequests() {
  return (
    <section className="p-8">
      <div className="mb-8">
        <p className="mb-2 text-sm text-red-400">RESPONSE QUEUE</p>
        <h1 className="text-3xl font-bold tracking-tight">Rescue Requests</h1>
        <p className="mt-2 text-sm text-white/40">
          Dispatch requests awaiting assignment or already en route.
        </p>
      </div>

      <div className="space-y-4">
        {rescueRequests.map((request) => (
          <article
            key={request.id}
            className="rounded-2xl border border-white/10 bg-white/[0.025] p-5 transition hover:border-white/20 hover:bg-white/[0.04]"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h3 className="font-semibold">{request.requester}</h3>
                <p className="mt-1 text-sm text-white/45">{request.need}</p>
              </div>
              <StatusBadge>{request.priority}</StatusBadge>
            </div>

            <div className="mt-5 grid gap-4 text-sm md:grid-cols-2">
              <div className="rounded-xl border border-white/10 bg-black/20 p-4">
                <p className="text-xs uppercase tracking-wider text-white/30">
                  People affected
                </p>
                <p className="mt-1 text-2xl font-semibold">
                  {request.people}
                </p>
              </div>

              <div className="rounded-xl border border-white/10 bg-black/20 p-4">
                <p className="text-xs uppercase tracking-wider text-white/30">
                  Team ETA
                </p>
                <p className="mt-1 text-2xl font-semibold">{request.eta}</p>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
