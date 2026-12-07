"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { loadProgress, loadStats, resetProgress, resetStats } from "@/lib/storage";
import type { LessonProgress, StatisticEntry } from "@/lib/types";
import Navbar from "@/components/Navbar";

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

  const cardStyle = { background: "var(--surface-strong)", border: "1px solid var(--border)" } as const;

  return (
    <main className="min-h-screen">
      <Navbar />
      <div className="mx-auto max-w-5xl px-4 py-6">
        <div className="mb-4">
          <Link href="/" className="text-sm hover:underline" style={{ color: "var(--muted)" }}>
            ← Back to menu
          </Link>
        </div>

        <h1 className="mb-6 text-3xl font-semibold" style={{ color: "var(--text)" }}>Your Statistics</h1>

        <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl p-4" style={cardStyle}>
            <div className="text-xs uppercase tracking-wider" style={{ color: "var(--muted)" }}>Average Accuracy</div>
            <div className="mt-2 text-2xl font-semibold" style={{ color: "var(--text)" }}>{summary.avgAcc.toFixed(2)}%</div>
          </div>
          <div className="rounded-xl p-4" style={cardStyle}>
            <div className="text-xs uppercase tracking-wider" style={{ color: "var(--muted)" }}>Average CPM</div>
            <div className="mt-2 text-2xl font-semibold" style={{ color: "var(--text)" }}>{Math.round(summary.avgCpm)}</div>
          </div>
          <div className="rounded-xl p-4" style={cardStyle}>
            <div className="text-xs uppercase tracking-wider" style={{ color: "var(--muted)" }}>Best CPM</div>
            <div className="mt-2 text-2xl font-semibold" style={{ color: "var(--accent)" }}>{summary.bestCpm}</div>
          </div>
          <div className="rounded-xl p-4" style={cardStyle}>
            <div className="text-xs uppercase tracking-wider" style={{ color: "var(--muted)" }}>Best Accuracy</div>
            <div className="mt-2 text-2xl font-semibold" style={{ color: "var(--accent)" }}>{summary.bestAcc.toFixed(2)}%</div>
          </div>
        </div>

        <div className="mb-6 rounded-xl p-5" style={cardStyle}>
          <h2 className="mb-2 text-lg font-medium" style={{ color: "var(--text)" }}>Lesson Progress</h2>
          {progress ? (
            <p style={{ color: "var(--muted)" }}>
              Current: <span style={{ color: "var(--text)" }}>{progress.difficulty}</span> · Lesson{" "}
              <span style={{ color: "var(--text)" }}>{progress.lessonNumber}</span>{" "}
              <span style={{ color: "var(--muted)" }}>
                ({progress.isFinished ? "completed" : "in progress"})
              </span>
            </p>
          ) : (
            <p style={{ color: "var(--muted)" }}>No progress yet.</p>
          )}
          <div className="mt-4 flex gap-3">
            <button
              onClick={() => {
                if (confirm("Reset lesson progress?")) {
                  resetProgress();
                  setProgress(loadProgress());
                }
              }}
              className="rounded-lg px-3 py-2 text-sm hover:opacity-80"
              style={{ color: "var(--text)", border: "1px solid var(--border)", background: "var(--surface)" }}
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
              className="rounded-lg px-3 py-2 text-sm hover:opacity-80"
              style={{ color: "var(--text)", border: "1px solid var(--border)", background: "var(--surface)" }}
            >
              Reset statistics
            </button>
          </div>
        </div>

        <div className="rounded-xl p-5" style={cardStyle}>
          <h2 className="mb-4 text-lg font-medium" style={{ color: "var(--text)" }}>Recent Sessions</h2>
          {recent.length === 0 ? (
            <p style={{ color: "var(--muted)" }}>No sessions recorded yet. Complete a lesson to see stats here.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead style={{ color: "var(--muted)" }}>
                  <tr style={{ borderBottom: "1px solid var(--border)" }}>
                    <th className="py-2 pr-4 font-medium">Time</th>
                    <th className="py-2 pr-4 font-medium">Difficulty</th>
                    <th className="py-2 pr-4 font-medium">Lesson</th>
                    <th className="py-2 pr-4 font-medium">Accuracy</th>
                    <th className="py-2 pr-4 font-medium">CPM</th>
                  </tr>
                </thead>
                <tbody>
                  {recent.map((s, i) => (
                    <tr key={i} style={{ borderBottom: "1px solid var(--border)", color: "var(--text)" }}>
                      <td className="py-2 pr-4" style={{ color: "var(--muted)" }}>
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
