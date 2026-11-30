"use client";

import { useState } from "react";
import { apiPut } from "@/lib/api";

export default function TrainingTodayToggle({ day, initialPlanned }: { day: string; initialPlanned: boolean }) {
  const [planned, setPlanned] = useState(initialPlanned);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function change(next: boolean) {
    setPlanned(next);
    setSaving(true);
    setError("");
    try {
      const saved = await apiPut<{ planned: boolean }>("/api/jiu-jitsu/today", { day, planned: next });
      setPlanned(saved.planned);
    } catch (e) {
      setPlanned(!next);
      setError(e instanceof Error ? e.message : "Could not save today’s plan.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="card p-4">
      <label className="flex min-h-11 items-center gap-3">
        <input
          type="checkbox"
          className="h-5 w-5 shrink-0 accent-accent"
          checked={planned}
          disabled={saving}
          onChange={(event) => change(event.target.checked)}
        />
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-extrabold">Training jiu-jitsu today</span>
          <span className="mt-0.5 block text-xs text-muted">Coach plans your gym sessions around it.</span>
        </span>
      </label>
      {error && <p role="alert" className="mt-2 text-sm text-danger">{error}</p>}
    </div>
  );
}
