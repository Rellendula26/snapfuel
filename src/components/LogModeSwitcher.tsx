"use client";

export type LogMode = "photo" | "manual";

interface LogModeSwitcherProps {
  mode: LogMode;
  onChange: (mode: LogMode) => void;
}

export function LogModeSwitcher({ mode, onChange }: LogModeSwitcherProps) {
  return (
    <div className="grid grid-cols-2 gap-1 rounded-xl border border-zinc-800 bg-zinc-900/80 p-1">
      <button
        type="button"
        onClick={() => onChange("photo")}
        className={`rounded-lg py-2.5 text-sm font-medium transition ${
          mode === "photo"
            ? "bg-emerald-500 text-zinc-950"
            : "text-zinc-400 hover:text-zinc-200"
        }`}
      >
        Photo log
      </button>
      <button
        type="button"
        onClick={() => onChange("manual")}
        className={`rounded-lg py-2.5 text-sm font-medium transition ${
          mode === "manual"
            ? "bg-emerald-500 text-zinc-950"
            : "text-zinc-400 hover:text-zinc-200"
        }`}
      >
        Manual log
      </button>
    </div>
  );
}
