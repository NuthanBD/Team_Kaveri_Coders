import { Users } from "lucide-react";

const adminCapabilities = [
  "Approve and audit rescuer access",
  "Manage operational staffing",
  "Review system-level emergency coordination",
];

export default function AdminUsers() {
  return (
    <section className="p-8">
      <div className="mb-8">
        <p className="mb-2 text-sm text-red-400">ADMIN CONTROL</p>
        <h1 className="text-3xl font-bold tracking-tight">
          Rescuer Management
        </h1>
        <p className="mt-2 text-sm text-white/40">
          Admin-only operational access for responder and system management.
        </p>
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/[0.025] p-5">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-red-500/10 p-3 text-red-400">
            <Users size={20} />
          </div>
          <div>
            <h3 className="font-semibold">Administrative Privileges</h3>
            <p className="mt-1 text-sm text-white/40">
              This area is hidden from Rescuer accounts.
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {adminCapabilities.map((capability) => (
            <div
              className="rounded-xl border border-white/10 bg-black/20 p-4 text-sm text-white/70"
              key={capability}
            >
              {capability}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
