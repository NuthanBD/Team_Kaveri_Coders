export default function LoadingState({ label = "Loading" }) {
  return (
    <div className="flex min-h-[240px] items-center justify-center text-sm text-white/40">
      {label}...
    </div>
  );
}
