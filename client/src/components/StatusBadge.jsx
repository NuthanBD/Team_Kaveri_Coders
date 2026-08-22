const styles = {
  Critical: "bg-red-500/15 text-red-400",
  High: "bg-orange-500/15 text-orange-400",
  Medium: "bg-yellow-500/15 text-yellow-400",
  Low: "bg-emerald-500/15 text-emerald-400",
  Open: "bg-red-500/15 text-red-400",
  "In Progress": "bg-orange-500/15 text-orange-400",
  Found: "bg-emerald-500/15 text-emerald-400",
  Available: "bg-emerald-500/15 text-emerald-400",
  Full: "bg-red-500/15 text-red-400",
};

export default function StatusBadge({ children }) {
  return (
    <span
      className={`rounded-full px-3 py-1 text-[10px] font-semibold uppercase ${
        styles[children] ?? "bg-white/10 text-white/60"
      }`}
    >
      {children}
    </span>
  );
}
