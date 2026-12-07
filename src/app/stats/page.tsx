"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { loadProgress, loadStats, resetProgress, resetStats } from "@/lib/storage";
import type { LessonProgress, StatisticEntry } from "@/lib/types";
import ThemeToggle from "@/components/ThemeToggle";

export default function StatsPage() {
  const [stats, setStats] = useState<StatisticEntry[]>([]);
  const [progress, setProgress] = useState<LessonProgress | null>(null);

  useEffect(() => {
    setStats(loadStats());
    setProgress(loadProgress());
  }, []);

  const summary = useMemo(() => {
    if (stats.length === 0) return { avgAcc: 0, avgCpm: 0, bestCpm: 0, bestAcc: 0 };
    const avgAcc = stats.reduce((a, s) => a + s.accuracy, 0) / stats.length;
    const avgCpm = stats.reduce((a, s) => a + s.charPerMin, 0) / stats.length;
    const bestCpm = Math.max(...stats.map((s) => s.charPerMin));
    const bestAcc = Math.max(...stats.map((s) => s.accuracy));
    return { avgAcc, avgCpm, bestCpm, bestAcc };
  }, [stats]);

  const recent = [...stats].reverse().slice(0, 30);

  return (
    <main className="min-h-screen px-4 py-6">
      <div className="mx-auto max-w-5xl">
        <div className="mb-6 flex items-center justify-between gap-3">
          <Link href="/" className="text-sm text-emerald-100/70 hover:text-emerald-50">
            ← Back to menu
          </Link>
          <div className="flex items-center gap-3">
            <span className="hidden text-xs uppercase tracking-[0.2em] text-emerald-200/50 sm:inline">
              Ultimate Myanmar Typing Wizard
            </span>
            <ThemeToggle />
          </div>
        </div>

        <h1 className="mb-6 text-3xl font-semibold text-emerald-50">Your Statistics</h1>

        <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-emerald-800/50 bg-emerald-950/30 p-4">
            <div className="text-xs uppercase tracking-wider text-emerald-200/60">Average Accuracy</div>
            <div className="mt-2 text-2xl font-semibold text-emerald-100">{summary.avgAcc.toFixed(2)}%</div>
          </div>
          <div className="rounded-xl border border-emerald-800/50 bg-emerald-950/30 p-4">
            <div className="text-xs uppercase tracking-wider text-emerald-200/60">Average CPM</div>
            <div className="mt-2 text-2xl font-semibold text-emerald-100">{Math.round(summary.avgCpm)}</div>
          </div>
          <div className="rounded-xl border border-emerald-800/50 bg-emerald-950/30 p-4">
            <div className="text-xs uppercase tracking-wider text-emerald-200/60">Best CPM</div>
            <div className="mt-2 text-2xl font-semibold text-[#e6d36a]">{summary.bestCpm}</div>
          </div>
          <div className="rounded-xl border border-emerald-800/50 bg-emerald-950/30 p-4">
            <div className="text-xs uppercase tracking-wider text-emerald-200/60">Best Accuracy</div>
            <div className="mt-2 text-2xl font-semibold text-[#e6d36a]">{summary.bestAcc.toFixed(2)}%</div>
          </div>
        </div>

        <div className="mb-6 rounded-xl border border-emerald-800/50 bg-emerald-950/30 p-5">
          <h2 className="mb-2 text-lg font-medium text-emerald-50">Lesson Progress</h2>
          {progress ? (
            <p className="text-emerald-100/75">
              Current: <span className="text-emerald-50">{progress.difficulty}</span> · Lesson{" "}
              <span className="text-emerald-50">{progress.lessonNumber}</span>{" "}
              <span className="text-emerald-100/50">
                ({progress.isFinished ? "completed" : "in progress"})
              </span>
            </p>
          ) : (
            <p className="text-emerald-100/50">No progress yet.</p>
          )}
          <div className="mt-4 flex gap-3">
            <button
              onClick={() => {
                if (confirm("Reset lesson progress?")) {
                  resetProgress();
                  setProgress(loadProgress());
                }
              }}
              className="rounded-lg border border-emerald-700/50 px-3 py-2 text-sm text-emerald-100/80 hover:bg-emerald-800/30"
            >
              Reset progress
            </button>
            <button
              onClick={() => {
                if (confirm("Reset all statistics?")) {
                  resetStats();
                  setStats([]);
                }
              }}
              className="rounded-lg border border-emerald-700/50 px-3 py-2 text-sm text-emerald-100/80 hover:bg-emerald-800/30"
            >
              Reset statistics
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-emerald-800/50 bg-emerald-950/30 p-5">
          <h2 className="mb-4 text-lg font-medium text-emerald-50">Recent Sessions</h2>
          {recent.length === 0 ? (
            <p className="text-emerald-100/50">No sessions recorded yet. Complete a lesson to see stats here.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="text-emerald-200/60">
                  <tr className="border-b border-emerald-800/40">
                    <th className="py-2 pr-4 font-medium">Time</th>
                    <th className="py-2 pr-4 font-medium">Difficulty</th>
                    <th className="py-2 pr-4 font-medium">Lesson</th>
                    <th className="py-2 pr-4 font-medium">Accuracy</th>
                    <th className="py-2 pr-4 font-medium">CPM</th>
                  </tr>
                </thead>
                <tbody>
                  {recent.map((s, i) => (
                    <tr key={i} className="border-b border-emerald-900/30 text-emerald-100/85">
                      <td className="py-2 pr-4 text-emerald-100/60">
                        {new Date(s.timestamp).toLocaleString()}
                      </td>
                      <td className="py-2 pr-4 capitalize">{s.difficulty}</td>
                      <td className="py-2 pr-4">{s.lessonNumber}</td>
                      <td className="py-2 pr-4">{s.accuracy.toFixed(2)}%</td>
                      <td className="py-2 pr-4">{s.charPerMin}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
