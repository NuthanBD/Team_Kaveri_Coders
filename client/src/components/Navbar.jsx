import { Bell, LogOut, Menu } from "lucide-react";
import GlobalSearch from "./GlobalSearch";

export default function Navbar({ active, onLogout, onToggleSidebar, user }) {
  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-white/10 bg-[#080b12]/90 px-8 backdrop-blur-xl">
      <div className="flex items-center gap-4">
        <button
          onClick={onToggleSidebar}
          className="rounded-lg p-2 text-white/60 hover:bg-white/5 hover:text-white"
          type="button"
        >
          <Menu size={21} />
        </button>

        <div>
          <p className="text-xs text-white/40">Emergency Operations</p>
          <h2 className="text-xl font-semibold">{active}</h2>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <GlobalSearch userRole={user.role} />

        <button
          className="relative rounded-xl border border-white/10 p-3 hover:bg-white/5"
          type="button"
        >
          <Bell size={18} />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500" />
        </button>

        <div className="hidden text-right md:block">
          <p className="text-sm font-medium">{user.name}</p>
          <p className="text-[10px] uppercase tracking-[0.18em] text-white/35">
            {user.role}
          </p>
        </div>

        <button
          className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-red-500 to-orange-400 font-semibold"
          onClick={onLogout}
          title="Logout"
          type="button"
        >
          <LogOut size={17} />
        </button>
      </div>
    </header>
  );
}
