"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { RefreshCw, Minus, Plus, ArrowRight, ShieldCheck, Zap, CreditCard, Timer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { useAppStore } from "@/lib/app-store";
import { RadarComparisonChart } from "@/components/charts/radar-chart";
import { MetricBarChart } from "@/components/charts/bar-chart";
import { formatDuration, formatCurrency, formatPercent } from "@/lib/utils";
import { toast } from "@/components/notifications";
import { cn } from "@/lib/utils";

const METRICS = [
  { key: "accuracy", label: "Accuracy", format: (v: number) => `${v.toFixed(1)}%`, lowerIsBetter: false },
  { key: "reasoning", label: "Reasoning", format: (v: number) => `${v.toFixed(1)}%`, lowerIsBetter: false },
  { key: "instructionFollowing", label: "Instruction Following", format: (v: number) => `${v.toFixed(1)}%`, lowerIsBetter: false },
  { key: "factuality", label: "Factuality", format: (v: number) => `${v.toFixed(1)}%`, lowerIsBetter: false },
  { key: "latencyMs", label: "Latency", format: (v: number) => formatDuration(v), lowerIsBetter: true },
  { key: "costPerEval", label: "Cost per Eval", format: (v: number) => formatCurrency(v), lowerIsBetter: true },
] as const;

type MetricEntry = (typeof METRICS)[number];

export default function ArenaPage() {
  const router = useRouter();
  const { models } = useAppStore();
  const [selectedIds, setSelectedIds] = React.useState<string[]>([
    models.length > 0 ? models[0].id : "",
    models.length > 1 ? models[1].id : "",
  ]);
  const [datasetId, setDatasetId] = React.useState("general-knowledge");

  if (models.length === 0) return null;

  const selected = models.filter((m) => selectedIds.includes(m.id));
  const others = models.filter((m) => !selectedIds.includes(m.id));

  const handleToggle = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id].slice(0, 4)
    );
  };

  const handleRemove = (id: string) => {
    setSelectedIds((prev) => prev.filter((x) => x !== id));
  };

  const handleReset = () => {
    setSelectedIds([models[0].id, models[1].id]);
    setDatasetId("general-knowledge");
    toast("Comparison reset", { description: "Default models restored" });
  };

  const winners = METRICS.map((m) => {
    const vals = selected.map((s) => s[m.key as keyof typeof s] as number);
    const better = m.lowerIsBetter ? Math.min(...vals) : Math.max(...vals);
    return selected.filter((s) => (s[m.key as keyof typeof s] as number) === better).map((s) => s.id);
  });

  const radarModels = selected.map((m) => ({
    name: m.displayName,
    color: {
      "claude-3-5-sonnet": "#a246f8",
      "gpt-4o": "#3b82f6",
      "gemini-2-5-pro": "#10b981",
      "gpt-4o-mini": "#f59e0b",
      "llama-3.3-70b": "#ef4444",
      "grok-2": "#06b6d4",
      "command-r-plus": "#8b5cf6",
      "claude-3-haiku": "#ec4899",
    }[m.id] ?? "#a1a1aa",
    data: METRICS.map((metric) => ({
      name: metric.label,
      value: m[metric.key as keyof typeof m] as number,
    })),
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-border/50 pb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">Model Arena</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Side-by-side model comparison on simulated benchmark data. Select 2–4 models to compare.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleReset} iconLeft={<RefreshCw className="h-4 w-4" />}>
            Reset
          </Button>
          <Button size="sm" iconLeft={<ArrowRight className="h-4 w-4" />} onClick={() => router.push("/runs/new")}>
            Run New Evaluation
          </Button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-semibold">Select Models</CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-0 space-y-2">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-xs font-medium text-muted-foreground">Selected</span>
                <span className="ml-auto text-sm font-medium text-foreground">
                  {selectedIds.length} / 4
                </span>
              </div>
              {selected.map((m) => (
                <div
                  key={m.id}
                  className="flex items-center gap-3 rounded-lg border border-input bg-secondary/50 p-2"
                >
                  <button
                    type="button"
                    onClick={() => handleRemove(m.id)}
                    className="rounded-md p-1 text-muted-foreground hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    aria-label={`Remove ${m.displayName}`}
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <div className="flex items-center gap-2 flex-1">
                    <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: MODEL_COLORS[m.id] }} />
                    <span className="text-sm font-medium text-foreground truncate">{m.displayName}</span>
                  </div>
                </div>
              ))}
              {selectedIds.length < 4 && (
                <div className="relative w-full">
                  <Select
                    value=""
                    onValueChange={(v: string) => {
                      if (v && !selectedIds.includes(v)) handleToggle(v);
                    }}
                    options={others.map((m) => ({ label: m.displayName, value: m.id }))}
                    placeholder="Add a model…"
                    disabled={selectedIds.length >= 4}
                    className="h-9"
                  />
                </div>
              )}
              {selectedIds.length >= 4 && (
                <p className="text-[11px] text-muted-foreground">Maximum of 4 models reached.</p>
              )}
            </CardContent>
          </Card>

          <Card className="mt-4">
            <CardHeader>
              <CardTitle className="text-base font-semibold">Benchmark Dataset</CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-0 space-y-3">
              <Select
                value={datasetId}
                onValueChange={setDatasetId}
                options={[
                  { label: "General Knowledge", value: "general-knowledge" },
                  { label: "Mathematical Reasoning", value: "math-reasoning" },
                  { label: "Code Generation", value: "code-generation" },
                  { label: "Instruction Following", value: "instruction-following" },
                  { label: "Factual Accuracy", value: "factual-accuracy" },
                  { label: "Safety & Reliability", value: "safety-reliability" },
                ]}
                className="h-9"
              />
              <p className="text-[11px] text-muted-foreground">
                All scores shown are simulated demo values for this benchmark.
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-8">
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-base font-semibold">Radar Comparison</CardTitle>
              </CardHeader>
              <CardContent className="p-4 pt-0 h-[380px]">
                <RadarComparisonChart
                  title="Capability profile"
                  models={radarModels}
                  height={300}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base font-semibold">Metric Breakdown</CardTitle>
              </CardHeader>
              <CardContent className="p-4 pt-0">
                {METRICS.map((metric) => {
                  const vals = selected.map((s) => s[metric.key as keyof typeof s] as number);
                  const better = metric.lowerIsBetter ? Math.min(...vals) : Math.max(...vals);
                  const winners2 = selected.filter(
                    (s) => (s[metric.key as keyof typeof s] as number) === better
                  );
                  return (
                    <div key={metric.key} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-foreground">{metric.label}</span>
                        <span className="text-xs text-muted-foreground">
                          {metric.lowerIsBetter ? "lower is better" : "higher is better"}
                        </span>
                      </div>
                      <MetricBarChart
                        data={selected.map((s) => ({
                          name: s.displayName,
                          value: s[metric.key as keyof typeof s] as number,
                        }))}
                        height={70}
                        valueFormatter={metric.format}
                      />
                      <div className="flex items-center gap-2 text-[11px]">
                        <span className="font-medium text-foreground">Leading:</span>
                        {winners2.map((m) => (
                          <span key={m.id} className="flex items-center gap-1 text-primary font-medium">
                            <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: MODEL_COLORS[m.id] }} />
                            {m.displayName}
                          </span>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-base font-semibold">Detailed Comparison Table</CardTitle>
              <p className="text-sm text-muted-foreground">
                Simulated demo scores for the {datasetId} benchmark.
              </p>
            </CardHeader>
            <CardContent className="p-4 pt-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="border-b border-border/50 text-[10px] uppercase tracking-wider text-muted-foreground">
                      <th className="text-left pb-3 pr-4">Model</th>
                      {METRICS.map((m) => (
                        <th key={m.key} className="text-right pb-3 pr-4">
                          {m.label}
                        </th>
                      ))}
                      <th className="text-right pb-3 pr-4">Winner</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selected.map((m) => (
                      <tr key={m.id} className="border-b border-border/50 hover:bg-accent/50 transition-colors">
                        <td className="pb-3 pr-4 text-sm font-medium text-foreground">
                          <div className="flex items-center gap-2">
                            <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: MODEL_COLORS[m.id] }} />
                            {m.displayName}
                          </div>
                        </td>
                        {METRICS.map((metric) => {
                          const val = m[metric.key as keyof typeof m] as number;
                          const better = metric.lowerIsBetter
                            ? Math.min(...selected.map((s) => s[metric.key as keyof typeof s] as number))
                            : Math.max(...selected.map((s) => s[metric.key as keyof typeof s] as number));
                          const isWinner = val === better;
                          return (
                            <td
                              key={metric.key}
                              className={cn(
                                "pb-3 pr-4 text-right text-sm",
                                isWinner
                                  ? "font-medium text-primary"
                                  : "text-muted-foreground"
                              )}
                            >
                              {metric.format(val)}
                            </td>
                          );
                        })}
                        <td className="pb-3 pr-4 text-right text-xs">
                          {winners
                            .flatMap((w, i) =>
                              w.includes(m.id) ? [METRICS[i].label] : []
                            )
                            .join(", ") || "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-3 text-[11px] text-muted-foreground">
                Latency and cost shown are simulated estimates per evaluation, not real measurements.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="bg-secondary/50 rounded-lg border border-border/50 p-4 mt-6">
        <div className="flex items-center gap-3">
          <ShieldCheck className="h-5 w-5 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">
            This arena uses deterministic simulated data. No real AI models were invoked and no API keys are required.
          </p>
        </div>
      </div>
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
