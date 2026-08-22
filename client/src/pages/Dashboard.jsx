import { Activity } from "lucide-react";
import { useNavigate } from "react-router-dom";
import StatusBadge from "../components/StatusBadge";
import { incidents, stats } from "../data/demoData";

export default function Dashboard() {
  const navigate = useNavigate();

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
                <p className="text-3xl font-bold">{stat.value}</p>
                <p className="text-xs text-white/40">{stat.change}</p>
              </div>
            </button>
          );
        })}
      </div>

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

          <button
            className="relative block h-[380px] w-full bg-[#101722] text-left"
            onClick={() => navigate("/map")}
            type="button"
          >
            <div className="absolute inset-0 opacity-20">
              <div className="h-full w-full bg-[linear-gradient(rgba(255,255,255,.08)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.08)_1px,transparent_1px)] bg-[size:45px_45px]" />
            </div>

            <div className="absolute left-[25%] top-[32%] h-4 w-4 animate-pulse rounded-full bg-red-500 shadow-[0_0_25px_rgba(239,68,68,.8)]" />
            <div className="absolute left-[58%] top-[45%] h-4 w-4 animate-pulse rounded-full bg-orange-400 shadow-[0_0_25px_rgba(251,146,60,.8)]" />
            <div className="absolute left-[43%] top-[67%] h-4 w-4 rounded-full bg-yellow-400 shadow-[0_0_20px_rgba(250,204,21,.7)]" />

            <div className="absolute bottom-5 left-5 rounded-xl border border-white/10 bg-black/50 px-4 py-3 backdrop-blur">
              <p className="text-xs text-white/40">Coverage Area</p>
              <p className="mt-1 text-sm font-medium">Belagavi District</p>
            </div>
            <div className="absolute bottom-5 right-5 rounded-xl border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm font-medium text-red-200 backdrop-blur">
              Open Live Map
            </div>
          </button>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.025]">
          <div className="border-b border-white/10 p-5">
            <h3 className="font-semibold">Recent Incidents</h3>
            <p className="mt-1 text-xs text-white/35">
              Latest reported emergencies
            </p>
          </div>

          <div className="divide-y divide-white/10">
            {incidents.map((incident) => (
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
