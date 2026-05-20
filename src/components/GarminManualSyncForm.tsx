"use client";

import { useState } from "react";
import { todayDateString } from "@/lib/utils";

interface GarminManualSyncFormProps {
  onSubmit: (data: {
    date: string;
    active_calories: number;
    resting_calories: number;
    total_calories_burned: number;
    steps: number;
  }) => Promise<void>;
  initialDate?: string;
}

export function GarminManualSyncForm({
  onSubmit,
  initialDate,
}: GarminManualSyncFormProps) {
  const [date, setDate] = useState(initialDate ?? todayDateString());
  const [active, setActive] = useState("");
  const [resting, setResting] = useState("");
  const [total, setTotal] = useState("");
  const [steps, setSteps] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  function autoTotal() {
    const a = parseInt(active, 10) || 0;
    const r = parseInt(resting, 10) || 0;
    if (a + r > 0) setTotal(String(a + r));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    try {
      await onSubmit({
        date,
        active_calories: parseInt(active, 10) || 0,
        resting_calories: parseInt(resting, 10) || 0,
        total_calories_burned: parseInt(total, 10) || 0,
        steps: parseInt(steps, 10) || 0,
      });
      setMessage("Saved! Your dashboard will reflect this data.");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Failed to save");
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "mt-1 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-zinc-100 outline-none focus:border-sky-500";

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4">
      <div>
        <h2 className="text-lg font-semibold text-zinc-100">Manual Garmin sync</h2>
        <p className="mt-1 text-sm text-zinc-500">
          MVP: enter your daily burn from the Garmin Connect app. OAuth coming soon.
        </p>
      </div>

      <label className="block">
        <span className="text-xs font-medium uppercase tracking-wide text-zinc-500">Date</span>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className={inputClass}
          required
        />
      </label>

      <div className="grid grid-cols-2 gap-3">
        <label className="block">
          <span className="text-xs font-medium uppercase tracking-wide text-zinc-500">
            Active calories
          </span>
          <input
            type="number"
            value={active}
            onChange={(e) => setActive(e.target.value)}
            onBlur={autoTotal}
            className={inputClass}
            placeholder="420"
          />
        </label>
        <label className="block">
          <span className="text-xs font-medium uppercase tracking-wide text-zinc-500">
            Resting calories
          </span>
          <input
            type="number"
            value={resting}
            onChange={(e) => setResting(e.target.value)}
            onBlur={autoTotal}
            className={inputClass}
            placeholder="1650"
          />
        </label>
      </div>

      <label className="block">
        <span className="text-xs font-medium uppercase tracking-wide text-zinc-500">
          Total burned
        </span>
        <input
          type="number"
          value={total}
          onChange={(e) => setTotal(e.target.value)}
          className={inputClass}
          placeholder="2070"
          required
        />
      </label>

      <label className="block">
        <span className="text-xs font-medium uppercase tracking-wide text-zinc-500">Steps</span>
        <input
          type="number"
          value={steps}
          onChange={(e) => setSteps(e.target.value)}
          className={inputClass}
          placeholder="8500"
        />
      </label>

      {message && (
        <p className={`text-sm ${message.includes("Saved") ? "text-emerald-400" : "text-red-400"}`}>
          {message}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-xl bg-sky-500 py-3 text-sm font-semibold text-zinc-950 disabled:opacity-50"
      >
        {loading ? "Saving…" : "Save Garmin data"}
      </button>
    </form>
  );
}
