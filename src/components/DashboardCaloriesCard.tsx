interface DashboardCaloriesCardProps {
  consumed: number;
  burned: number;
  net: number;
}

export function DashboardCaloriesCard({
  consumed,
  burned,
  net,
}: DashboardCaloriesCardProps) {
  const max = Math.max(consumed, burned, 1);
  const consumedPct = Math.min(100, (consumed / max) * 100);
  const burnedPct = Math.min(100, (burned / max) * 100);
  const netPositive = net >= 0;

  return (
    <div className="rounded-2xl border border-zinc-800 bg-gradient-to-br from-zinc-900 to-zinc-950 p-5 shadow-lg">
      <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">
        Today&apos;s energy
      </p>

      <div className="mt-4 grid grid-cols-3 gap-3 text-center">
        <div>
          <p className="text-2xl font-bold text-emerald-400">{consumed}</p>
          <p className="text-xs text-zinc-500">Consumed</p>
        </div>
        <div>
          <p className="text-2xl font-bold text-sky-400">{burned}</p>
          <p className="text-xs text-zinc-500">Burned</p>
        </div>
        <div>
          <p
            className={`text-2xl font-bold ${
              netPositive ? "text-amber-400" : "text-violet-400"
            }`}
          >
            {net > 0 ? "+" : ""}
            {net}
          </p>
          <p className="text-xs text-zinc-500">Net</p>
        </div>
      </div>

      <div className="mt-5 space-y-3">
        <div>
          <div className="mb-1 flex justify-between text-xs text-zinc-500">
            <span>Consumed</span>
            <span>{consumed} kcal</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-zinc-800">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all"
              style={{ width: `${consumedPct}%` }}
            />
          </div>
        </div>
        <div>
          <div className="mb-1 flex justify-between text-xs text-zinc-500">
            <span>Burned</span>
            <span>{burned} kcal</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-zinc-800">
            <div
              className="h-full rounded-full bg-sky-500 transition-all"
              style={{ width: `${burnedPct}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

