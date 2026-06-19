export function Progress({ value = 0 }) {
  return (
    <div className="h-2 overflow-hidden rounded-full bg-neutral-800">
      <div
        className="h-full rounded-full bg-[#22c55e] transition-all"
        style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
      />
    </div>
  );
}
