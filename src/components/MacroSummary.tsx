interface MacroSummaryProps {
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  targets?: { protein: number; carbs: number; fat: number };
}

export function MacroSummary({
  protein_g,
  carbs_g,
  fat_g,
  targets = { protein: 150, carbs: 200, fat: 65 },
}: MacroSummaryProps) {
  const macros = [
    { label: "Protein", value: protein_g, target: targets.protein, color: "bg-rose-500" },
    { label: "Carbs", value: carbs_g, target: targets.carbs, color: "bg-amber-500" },
    { label: "Fat", value: fat_g, target: targets.fat, color: "bg-violet-500" },
  ];

  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4">
      <h3 className="text-sm font-semibold text-zinc-300">Macros</h3>
      <div className="mt-3 space-y-3">
        {macros.map((m) => {
          const pct = Math.min(100, (m.value / m.target) * 100);
          return (
            <div key={m.label}>
              <div className="mb-1 flex justify-between text-xs">
                <span className="text-zinc-400">{m.label}</span>
                <span className="text-zinc-300">
                  {m.value.toFixed(0)}g / {m.target}g
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-zinc-800">
                <div
                  className={`h-full rounded-full ${m.color} transition-all`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
