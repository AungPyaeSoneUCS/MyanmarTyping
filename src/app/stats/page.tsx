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
    // Read localStorage after mount to keep server and client markup identical.
    // eslint-disable-next-line react-hooks/set-state-in-effect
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
    <main className="min-h-screen">
      <Navbar />
      <div className="mx-auto max-w-5xl px-4 py-6">
        <div className="mb-4">
          <Link
            href="/"
            className="technical text-[11px] hover:underline"
            style={{ color: "var(--link)" }}
          >
            ← Back to menu
          </Link>
        </div>

        <header className="mb-6">
          <p className="eyebrow" style={{ color: "var(--soft)" }}>PROGRESS / STATISTICS</p>
          <h1 className="display-title mt-2 text-[28px] leading-tight" style={{ color: "var(--ink)" }}>
            Your Statistics
          </h1>
        </header>

        <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="editorial-card p-4">
            <div className="eyebrow" style={{ color: "var(--soft)" }}>Average Accuracy</div>
            <div className="technical mt-2 text-2xl" style={{ color: "var(--ink)" }}>
              {summary.avgAcc.toFixed(2)}%
            </div>
          </div>
          <div className="editorial-card p-4">
            <div className="eyebrow" style={{ color: "var(--soft)" }}>Average CPM</div>
            <div className="technical mt-2 text-2xl" style={{ color: "var(--ink)" }}>
              {Math.round(summary.avgCpm)}
            </div>
          </div>
          <div
            className="rounded-[6px] p-4"
            style={{ background: "var(--accent-tint)", border: "1px solid var(--accent)" }}
          >
            <div className="eyebrow" style={{ color: "var(--muted)" }}>Best CPM</div>
            <div className="technical mt-2 text-2xl" style={{ color: "var(--ink)" }}>
              {summary.bestCpm}
            </div>
          </div>
          <div className="editorial-card p-4">
            <div className="eyebrow" style={{ color: "var(--soft)" }}>Best Accuracy</div>
            <div className="technical mt-2 text-2xl" style={{ color: "var(--ink)" }}>
              {summary.bestAcc.toFixed(2)}%
            </div>
          </div>
        </div>

        <div className="editorial-card mb-6 p-5">
          <p className="eyebrow" style={{ color: "var(--soft)" }}>CURRENT POSITION</p>
          <h2 className="mt-2 text-lg font-semibold" style={{ color: "var(--ink)" }}>Lesson Progress</h2>
          {progress ? (
            <p className="mt-2 text-[13px]" style={{ color: "var(--muted)" }}>
              Current: <span style={{ color: "var(--ink)" }}>{progress.difficulty}</span> · Lesson{" "}
              <span className="technical" style={{ color: "var(--ink)" }}>{progress.lessonNumber}</span>{" "}
              <span style={{ color: "var(--muted)" }}>
                ({progress.isFinished ? "completed" : "in progress"})
              </span>
            </p>
          ) : (
            <p className="mt-2 text-[13px]" style={{ color: "var(--muted)" }}>No progress yet.</p>
          )}
          <div className="mt-4 flex gap-3">
            <button
              onClick={() => {
                if (confirm("Reset lesson progress?")) {
                  resetProgress();
                  setProgress(loadProgress());
                }
              }}
              className="editorial-button px-3 py-2 text-[13px]"
              style={{ background: "var(--paper-2)", color: "var(--ink)" }}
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
              className="editorial-button px-3 py-2 text-[13px]"
              style={{ background: "var(--paper-2)", color: "var(--ink)" }}
            >
              Reset statistics
            </button>
          </div>
        </div>

        <div className="editorial-card p-5">
          <p className="eyebrow" style={{ color: "var(--soft)" }}>SESSION LOG</p>
          <h2 className="mb-4 mt-2 text-lg font-semibold" style={{ color: "var(--ink)" }}>Recent Sessions</h2>
          {recent.length === 0 ? (
            <p className="text-[13px]" style={{ color: "var(--muted)" }}>
              No sessions recorded yet. Complete a lesson to see stats here.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[13px]">
                <thead style={{ color: "var(--soft)" }}>
                  <tr style={{ borderBottom: "1px solid var(--rule-solid)" }}>
                    <th className="eyebrow py-2 pr-4">Time</th>
                    <th className="eyebrow py-2 pr-4">Difficulty</th>
                    <th className="eyebrow py-2 pr-4">Lesson</th>
                    <th className="eyebrow py-2 pr-4">Accuracy</th>
                    <th className="eyebrow py-2 pr-4">CPM</th>
                  </tr>
                </thead>
                <tbody>
                  {recent.map((s, i) => (
                    <tr key={i} style={{ borderBottom: "1px solid var(--rule)", color: "var(--ink)" }}>
                      <td className="technical py-2 pr-4" style={{ color: "var(--muted)" }}>
                        {new Date(s.timestamp).toLocaleString()}
                      </td>
                      <td className="py-2 pr-4 capitalize">{s.difficulty}</td>
                      <td className="technical py-2 pr-4">{s.lessonNumber}</td>
                      <td className="technical py-2 pr-4">{s.accuracy.toFixed(2)}%</td>
                      <td className="technical py-2 pr-4">{s.charPerMin}</td>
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
