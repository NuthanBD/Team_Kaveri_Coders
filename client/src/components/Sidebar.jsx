import { ShieldAlert } from "lucide-react";
import { NavLink } from "react-router-dom";

export default function Sidebar({
  active,
  navigation,
  sidebarOpen,
}) {
  return (
    <aside
      className={`fixed left-0 top-0 z-40 h-screen border-r border-white/10 bg-[#0d111a] transition-all duration-300 ${
        sidebarOpen ? "w-64" : "w-20"
      }`}
    >
      <div className="flex h-20 items-center border-b border-white/10 px-5">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-500/15 text-red-400">
          <ShieldAlert size={22} />
        </div>

        {sidebarOpen && (
          <div className="ml-3">
            <h1 className="text-lg font-bold tracking-tight">RELAY</h1>
            <p className="text-[10px] uppercase tracking-[0.2em] text-white/40">
              Emergency Response
            </p>
          </div>
        )}
      </div>

      <nav className="space-y-2 p-3">
        {navigation.map((item) => {
          const Icon = item.icon;
          const selected = active === item.name;

          return (
            <NavLink
              key={item.name}
              to={item.path}
              className={`flex w-full items-center rounded-xl px-3 py-3 transition ${
                selected
                  ? "bg-red-500/15 text-red-400"
                  : "text-white/50 hover:bg-white/5 hover:text-white"
              }`}
            >
              <Icon size={20} />

              {sidebarOpen && (
                <span className="ml-3 text-sm font-medium">{item.name}</span>
              )}
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
}
