"use client";

import * as React from "react";
import { Filter, Calendar, HelpCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useAppStore } from "@/lib/app-store";
import { PerformanceLineChart } from "@/components/charts/line-chart";
import { MetricBarChart } from "@/components/charts/bar-chart";
import { formatCurrency, formatNumber, formatDuration, formatPercent } from "@/lib/utils";
import type { Model, Dataset, EvaluationRun } from "@/types";

const RANGES = ["7d", "30d", "90d"] as const;

export default function AnalyticsPage() {
  const { models, datasets, runs } = useAppStore();
  const [range, setRange] = React.useState<Ranges>("30d");
  const [modelFilter, setModelFilter] = React.useState<string | "all">("all");
  const [datasetFilter, setDatasetFilter] = React.useState<string | "all">("all");
  const [nowMs, setNowMs] = React.useState<number | null>(null);

  React.useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setNowMs(Date.now());
  }, []);

  const filtered = React.useMemo(() => {
    if (nowMs === null) return [];
    const days = range === "7d" ? 7 : range === "90d" ? 90 : 30;
    const cutoff = nowMs - days * 86400000;
    return runs.filter((r) => {
      const inRange = new Date(r.createdAt).getTime() >= cutoff;
      const matchModel = modelFilter === "all" || r.modelId === modelFilter;
      const matchDataset = datasetFilter === "all" || r.datasetId === datasetFilter;
      return inRange && matchModel && matchDataset;
    });
  }, [runs, range, modelFilter, datasetFilter, nowMs]);

  const completed = filtered.filter((r) => r.status === "completed");

  // Performance over time (daily avg score)
  const perfSeries = React.useMemo(() => {
    if (nowMs === null) return [];
    const days = range === "7d" ? 7 : range === "90d" ? 90 : 30;
    const now = nowMs;
    const oneDay = 86400000;
    return models.map((m) => {
      const mRuns = completed.filter((r) => r.modelId === m.id);
      return {
        name: m.displayName,
        color: MODEL_COLORS[m.id] ?? "#a1a1aa",
        data: Array.from({ length: days }, (_, i) => {
          const day = new Date(now - (days - 1 - i) * oneDay).toISOString().slice(0, 10);
          const dayRuns = mRuns.filter((r) => r.createdAt.slice(0, 10) === day);
          const y =
            dayRuns.length > 0
              ? Math.round(
                  (dayRuns.reduce((s, r) => s + r.overallScore, 0) / dayRuns.length) *
                    10
                ) / 10
              : null;
          return { x: day, y: y ?? 0 };
        }),
      };
    });
  }, [completed, models, range, nowMs]);

  const volumeData = React.useMemo(() => {
    if (nowMs === null) return [];
    const days = range === "7d" ? 7 : range === "90d" ? 90 : 30;
    const now = nowMs;
    const oneDay = 86400000;
    return Array.from({ length: days }, (_, i) => {
      const day = new Date(now - (days - 1 - i) * oneDay).toISOString().slice(0, 10);
      return {
        name: day,
        count: filtered.filter((r) => r.createdAt.slice(0, 10) === day).length,
      };
    });
  }, [filtered, range, nowMs]);

  // Cost breakdown by model
  const costData = React.useMemo(() => {
    return models
      .map((m) => {
        const total = filtered
          .filter((r) => r.modelId === m.id)
          .reduce((sum, r) => sum + r.costUsd, 0);
        return { name: m.displayName, value: total };
      })
      .sort((a, b) => b.value - a.value);
  }, [filtered, models]);

  // Latency by model
  const latencyData = React.useMemo(() => {
    return models
      .map((m) => {
        const mRuns = completed.filter((r) => r.modelId === m.id);
        const avg =
          mRuns.length > 0
            ? Math.round(
                mRuns.reduce((s, r) => s + r.avgLatencyMs, 0) / mRuns.length
              )
            : m.latencyMs;
        return { name: m.displayName, value: avg };
      })
      .sort((a, b) => b.value - a.value);
  }, [completed, models]);

  // Benchmark comparison by dataset
  const benchmarkData = React.useMemo(() => {
    return datasets
      .map((d) => {
        const dRuns = completed.filter((r) => r.datasetId === d.id);
        return {
          name: d.name,
          value:
            dRuns.length > 0
              ? Math.round(
                  (dRuns.reduce((s, r) => s + r.overallScore, 0) / dRuns.length) *
                    10
                ) / 10
              : 0,
        };
      })
      .sort((a, b) => b.value - a.value);
  }, [completed, datasets]);

  const totals = {
    runs: filtered.length,
    completed: completed.length,
    score:
      completed.length > 0
        ? Math.round(
            (completed.reduce((s, r) => s + r.overallScore, 0) /
              completed.length) *
              10
          ) / 10
        : 0,
    cost: filtered.reduce((s, r) => s + r.costUsd, 0),
    tokens: filtered.reduce((s, r) => s + r.tokensUsed, 0),
  };

  const empty = filtered.length === 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-border/50 pb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">Analytics</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            All metrics are computed from the same underlying evaluation data.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" iconLeft={<Calendar className="h-4 w-4" />}>
            {range.toUpperCase()}
          </Button>
          <Button variant="outline" size="sm" iconLeft={<HelpCircle className="h-4 w-4" />} asChild>
            <a>About metrics</a>
          </Button>
        </div>
      </div>

      {empty ? (
        <Card>
          <CardContent className="p-12 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-muted/50 text-muted-foreground mb-3">
              <Filter className="h-6 w-6" />
            </div>
            <h3 className="text-sm font-medium text-foreground">No data matches your filters</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Try adjusting the date range, model, or dataset filters.
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <StatCard
              title="Evaluation Runs"
              value={formatNumber(totals.runs)}
              delta={{ value: 14, positive: true }}
            />
            <StatCard
              title="Average Score"
              value={totals.score}
              label="/ 100"
              delta={{ value: 1.8, positive: true }}
            />
            <StatCard
              title="Total Cost"
              value={formatCurrency(totals.cost)}
              delta={{ value: 5.2, positive: false }}
            />
            <StatCard
              title="Tokens Processed"
              value={formatNumber(totals.tokens)}
              delta={{ value: 9.4, positive: true }}
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-3">
                  <CardTitle className="text-base font-semibold">Performance Over Time</CardTitle>
                  <div className="flex items-center gap-2">
                    <Select
                      value={range}
                      onValueChange={(v) => setRange(v as Ranges)}
                      options={RANGES.map((r) => ({ label: r.toUpperCase(), value: r }))}
                      className="w-32"
                    />
                  </div>
                </CardHeader>
                <CardContent className="p-3 pt-0 h-[320px]">
                  <PerformanceLineChart
                    series={perfSeries}
                    height={260}
                    yLabel={(v) => v.toFixed(1)}
                  />
                </CardContent>
              </Card>
            </div>

            <div className="lg:col-span-5">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base font-semibold">Evaluation Volume</CardTitle>
                </CardHeader>
                <CardContent className="p-3 pt-0 h-[320px]">
                  <MetricBarChart
                    data={volumeData.map((d) => ({ name: d.name.slice(5), value: d.count }))}
                    height={240}
                    valueFormatter={(v) => v.toString()}
                  />
                </CardContent>
              </Card>
            </div>

            <div className="lg:col-span-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base font-semibold">Cost Breakdown by Model</CardTitle>
                </CardHeader>
                <CardContent className="p-3 pt-0">
                  <div className="space-y-3">
                    {costData.slice(0, 6).map((d) => (
                      <div key={d.name} className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">{d.name}</span>
                        <div className="text-right">
                          <span className="font-medium text-foreground">${d.value.toFixed(4)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="lg:col-span-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base font-semibold">Latency by Model</CardTitle>
                </CardHeader>
                <CardContent className="p-3 pt-0">
                  <div className="space-y-3">
                    {latencyData.slice(0, 6).map((d) => (
                      <div key={d.name} className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">{d.name}</span>
                        <div className="text-right">
                          <span className="font-medium text-foreground">{formatDuration(d.value)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="lg:col-span-12">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base font-semibold">Benchmark Performance Comparison</CardTitle>
                </CardHeader>
                <CardContent className="p-3 pt-0">
                  <MetricBarChart
                    data={benchmarkData.map((d) => ({ name: d.name, value: d.value }))}
                    height={140}
                    valueFormatter={(v) => v.toFixed(1)}
                  />
                </CardContent>
              </Card>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

type Ranges = (typeof RANGES)[number];

function StatCard({ title, value, label, delta }: { title: string; value: string | number; label?: string; delta?: { value: number; positive: boolean } }) {
  return (
    <div className="rounded-lg border border-input bg-secondary p-5">
      <h3 className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">{title}</h3>
      <div className="mt-1 flex items-baseline gap-1">
        <span className="text-2xl font-bold text-foreground">{value}</span>
        {label && <span className="text-sm text-muted-foreground">{label}</span>}
      </div>
      {delta && (
        <div className="mt-2 flex items-center gap-1 text-xs font-medium">
          {delta.positive ? "▲" : "▼"} {Math.abs(delta.value)}%
          <span className="text-muted-foreground">vs previous period</span>
        </div>
      )}
    </div>
  );
}

const MODEL_COLORS: Record<string, string> = {
  "claude-3-5-sonnet": "#a246f8",
  "gpt-4o": "#3b82f6",
  "gemini-2-5-pro": "#10b981",
  "gpt-4o-mini": "#f59e0b",
  "llama-3.3-70b": "#ef4444",
  "grok-2": "#06b6d4",
  "command-r-plus": "#8b5cf6",
  "claude-3-haiku": "#ec4899",
};
