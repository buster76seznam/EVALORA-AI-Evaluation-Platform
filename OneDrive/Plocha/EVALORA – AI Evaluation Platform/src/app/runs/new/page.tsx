"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Play, ArrowRight, Sparkles, FileText, Timer, Users, CreditCard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useAppStore } from "@/lib/app-store";
import { formatDuration, formatCurrency } from "@/lib/utils";
import { toast } from "@/components/notifications";
import type { Model, Dataset, MetricScore, EvaluationRun } from "@/types";
import { cn } from "@/lib/utils";

const STEPS = ["Configure", "Review", "Running", "Results"] as const;

const DEFAULT_METRICS = ["Accuracy", "Reasoning", "Instruction Following", "Factuality"];

export default function NewEvaluationPage() {
  const router = useRouter();
  const { models, datasets, addRun } = useAppStore();

  const [step, setStep] = React.useState<typeof STEPS[number]>("Configure");
  const [modelId, setModelId] = React.useState<string | null>(null);
  const [datasetId, setDatasetId] = React.useState<string | null>(null);
  const [metrics, setMetrics] = React.useState<string[]>([...DEFAULT_METRICS]);
  const [sampleCount, setSampleCount] = React.useState(100);
  const [running, setRunning] = React.useState(false);
  const [progress, setProgress] = React.useState(0);
  const [statusText, setStatusText] = React.useState("Initializing evaluation…");
  const [result, setResult] = React.useState<{ run: EvaluationRun; metrics: MetricScore[] } | null>(null);

  const model = models.find((m) => m.id === modelId);
  const dataset = datasets.find((d) => d.id === datasetId);

  const availableMetrics = [
    "Accuracy",
    "Reasoning",
    "Instruction Following",
    "Factuality",
    "Safety",
  ];

  const canConfigure = Boolean(modelId && datasetId && metrics.length > 0);

  const goBack = () => {
    if (step === "Review") setStep("Configure");
    else if (step === "Running") setStep("Review");
  };

  const handleStart = () => {
    if (!model || !dataset) return;
    setStep("Running");
    setRunning(true);
    setProgress(0);
    setStatusText("Provisioning evaluation environment…");

    const messages = [
      "Provisioning evaluation environment…",
      "Loading dataset samples…",
      "Running inference batch 1 of 4…",
      "Running inference batch 2 of 4…",
      "Running inference batch 3 of 4…",
      "Running inference batch 4 of 4…",
      "Computing metric scores…",
      "Finalizing results…",
    ];

    let i = 0;
    const tick = () => {
      if (i >= messages.length) {
        finishRun();
        return;
      }
      setStatusText(messages[i]);
      setProgress(Math.round(((i + 1) / messages.length) * 100));
      i++;
      setTimeout(tick, 450);
    };
    setTimeout(tick, 400);
  };

  const finishRun = () => {
    if (!model || !dataset) return;
    const base = model.overallScore;
    const variance = (seed: number) => ((seed % 7) - 3) * 0.5;
    const s1 = Math.round((base + variance(1)) * 10) / 10;
    const s2 = Math.round((base + variance(2)) * 10) / 10;
    const s3 = Math.round((base + variance(3)) * 10) / 10;
    const s4 = Math.round((base + variance(4)) * 10) / 10;
    const overall = Math.round(((s1 + s2 + s3 + s4) / 4) * 10) / 10;

    const metricScores: MetricScore[] = [
      { name: "Accuracy", value: s1, weight: 0.3 },
      { name: "Reasoning", value: s2, weight: 0.25 },
      { name: "Instruction Following", value: s3, weight: 0.25 },
      { name: "Factuality", value: s4, weight: 0.2 },
    ];

    const run: EvaluationRun = {
      // eslint-disable-next-line react-hooks/purity
      id: `run-${Date.now()}`,
      modelId: model.id,
      datasetId: dataset.id,
      name: `${model.displayName} × ${dataset.name} · ${new Date().toLocaleDateString()}`,
      status: "completed",
      createdAt: new Date().toISOString(),
      sampleCount,
      overallScore: overall,
      metrics: metricScores,
      // eslint-disable-next-line react-hooks/purity
      tokensUsed: Math.floor(sampleCount * (400 + Math.floor(Math.random() * 600))),
      costUsd: Math.round(sampleCount * model.costPerEval * 100 * 100) / 100,
      // eslint-disable-next-line react-hooks/purity
      avgLatencyMs: Math.floor(model.latencyMs * (0.9 + Math.random() * 0.3)),
      successRate: Math.round((overall / 100) * 1000) / 10,
      samples: [],
    };

    addRun(run);
    setResult({ run, metrics: metricScores });
    setRunning(false);
    setStep("Results");
    setStatusText("Completed");
    setProgress(100);
    toast("Evaluation complete", { description: `Run "${run.name}" finished with score ${overall}.` });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between border-b border-border/50 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">New Evaluation</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Create and run a simulated model evaluation against a benchmark dataset.
          </p>
        </div>
        <div className="flex gap-1 text-xs text-muted-foreground">
          {STEPS.map((s, i) => (
            <span
              key={s}
              className={cn(
                "px-2 py-1 rounded border",
                s === step ? "bg-primary text-primary-foreground border-primary" : "border-transparent text-muted-foreground"
              )}
            >
              {s}
            </span>
          ))}
        </div>
      </div>

      {step === "Configure" && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-semibold">Configure Evaluation</CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0 space-y-5">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Model</label>
                <div className="grid gap-2">
                  {models.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setModelId(m.id)}
                      className={cn(
                        "flex items-center gap-3 rounded-lg border p-3 text-left transition-colors",
                        modelId === m.id
                          ? "bg-primary/10 border-primary text-primary"
                          : "border-input bg-secondary text-foreground hover:bg-accent/50"
                      )}
                    >
                      <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: MODEL_COLORS[m.id] }} />
                      <div>
                        <div className="font-medium">{m.displayName}</div>
                        <div className="text-xs text-muted-foreground">{m.provider}</div>
                      </div>
                      <div className="ml-auto text-right">
                        <div className="text-sm font-medium">{m.overallScore}</div>
                        <div className="text-[10px] text-muted-foreground">score</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Dataset</label>
                <div className="grid gap-2">
                  {datasets.map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => setDatasetId(d.id)}
                      className={cn(
                        "flex items-center gap-3 rounded-lg border p-3 text-left transition-colors",
                        datasetId === d.id
                          ? "bg-primary/10 border-primary text-primary"
                          : "border-input bg-secondary text-foreground hover:bg-accent/50"
                      )}
                    >
                      <div className="flex-1">
                        <div className="font-medium">{d.name}</div>
                        <div className="text-xs text-muted-foreground">{d.sampleCount.toLocaleString()} samples · {d.category}</div>
                      </div>
                      <Badge variant="secondary" className="ml-auto">
                        {d.category}
                      </Badge>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Metrics</label>
              <div className="flex flex-wrap gap-2">
                {availableMetrics.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() =>
                      setMetrics((prev) =>
                        prev.includes(m) ? prev.filter((x) => x !== m) : [...prev, m]
                      )
                    }
                    className={cn(
                      "rounded-md border px-3 py-1.5 text-sm font-medium transition-colors",
                      metrics.includes(m)
                        ? "bg-primary/10 border-primary text-primary"
                        : "border-input bg-secondary text-foreground hover:bg-accent/50"
                    )}
                  >
                    {m}
                  </button>
                ))}
              </div>
              <p className="mt-1 text-[11px] text-muted-foreground">
                Select at least one metric to evaluate.
              </p>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Sample Count</label>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setSampleCount((c) => Math.max(10, c - 50))}
                  className="rounded-md p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  aria-label="Decrease samples"
                >
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" /></svg>
                </button>
                <input
                  type="number"
                  value={sampleCount}
                  onChange={(e) => setSampleCount(Math.max(10, Math.min(5000, parseInt(e.target.value) || 10)))}
                  className="w-24 h-9 rounded-md border border-input bg-background text-center text-sm"
                />
                <button
                  type="button"
                  onClick={() => setSampleCount((c) => Math.min(5000, c + 50))}
                  className="rounded-md p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  aria-label="Increase samples"
                >
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                </button>
              </div>
              <p className="mt-1 text-[11px] text-muted-foreground">
                Estimated duration ~{Math.ceil((sampleCount / 100) * 0.4)}s (simulated)
              </p>
            </div>
          </CardContent>
          <CardFooter className="border-t border-border/50 p-4 flex justify-end gap-2">
            <Button variant="outline" onClick={() => router.push("/runs")}>
              Cancel
            </Button>
            <Button disabled={!canConfigure} onClick={() => setStep("Review")}>
              Continue <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </CardFooter>
        </Card>
      )}

      {step === "Review" && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-semibold">Review Configuration</CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0 space-y-4">
            <div className="grid gap-4 md:grid-cols-4 items-center">
              <div className="flex flex-col gap-1">
                <span className="text-[11px] text-muted-foreground">Model</span>
                <span className="font-medium text-foreground">{model ? model.displayName : "—"}</span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-[11px] text-muted-foreground">Dataset</span>
                <span className="font-medium text-foreground">{dataset ? dataset.name : "—"}</span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-[11px] text-muted-foreground">Metrics</span>
                <span className="text-sm text-muted-foreground truncate">{metrics.join(", ")}</span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-[11px] text-muted-foreground">Samples</span>
                <span className="font-medium text-foreground">{sampleCount}</span>
              </div>
            </div>

            <Separator />

            <div className="grid gap-3 md:grid-cols-2">
              <div className="rounded-lg border border-input bg-secondary p-3">
                <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Est. Cost</div>
                <div className="text-lg font-bold text-foreground">
                  ${formatCurrency(sampleCount * (model ? model.costPerEval : 0))}
                </div>
              </div>
              <div className="rounded-lg border border-input bg-secondary p-3">
                <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Est. Duration</div>
                <div className="text-lg font-bold text-foreground">
                  {formatDuration(model?.latencyMs ?? 0)} per sample
                </div>
              </div>
            </div>

            <div className="bg-secondary/50 rounded-lg border border-border/50 p-3">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">
                  This is a simulated demo run. No real model is invoked and no API key is required.
                </span>
              </div>
            </div>
          </CardContent>
          <CardFooter className="border-t border-border/50 p-4 flex justify-between gap-2">
            <Button variant="outline" onClick={goBack}>
              Back
            </Button>
            <Button onClick={handleStart}>
              Start Evaluation <Play className="ml-2 h-4 w-4" />
            </Button>
          </CardFooter>
        </Card>
      )}

      {step === "Running" && (
        <Card className="py-12">
          <CardContent className="p-6 pt-0 text-center">
            <div className="flex justify-center mb-6">
              <div className="relative h-24 w-24">
                <svg className="h-full w-full" transform="rotate(-90)">
                  <circle
                    cx="60"
                    cy="60"
                    r="50"
                    stroke="#18181b"
                    strokeWidth="8"
                    fill="none"
                  />
                  <circle
                    cx="60"
                    cy="60"
                    r="50"
                    stroke="#a246f8"
                    strokeWidth="8"
                    fill="none"
                    strokeDasharray="314"
                    strokeDashoffset={`${314 - (progress / 100) * 314}`}
                    className="transition-all duration-500 ease-linear"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-3xl font-bold text-foreground">{progress}%</span>
                  <span className="text-xs text-muted-foreground mt-1">complete</span>
                </div>
              </div>
            </div>
            <h2 className="text-lg font-bold text-foreground mb-2">Running Evaluation</h2>
            <p className="text-sm text-muted-foreground mb-6">{statusText}</p>
            <div className="w-full max-w-md mx-auto rounded-lg border border-input bg-secondary overflow-hidden">
              <div
                className="h-3 bg-primary transition-all duration-300 ease-linear"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="mt-4 text-xs text-muted-foreground">
              Deterministic simulation — no real model calls are made.
            </p>
          </CardContent>
        </Card>
      )}

      {step === "Results" && result && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-semibold">Evaluation Complete</CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0 space-y-4">
            <div className="flex items-center justify-between mb-4">
              <div>
                <div className="text-[11px] uppercase tracking-wider text-muted-foreground">Run Name</div>
                <div className="font-medium text-foreground">{result.run.name}</div>
              </div>
              <Badge variant="success">Completed</Badge>
            </div>

            <div className="grid gap-4 md:grid-cols-4">
              <div className="rounded-lg border border-input bg-secondary p-3">
                <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Overall Score</div>
                <div className="text-2xl font-bold text-foreground">{result.run.overallScore}</div>
              </div>
              <div className="rounded-lg border border-input bg-secondary p-3">
                <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Tokens Used</div>
                <div className="text-2xl font-bold text-foreground">{result.run.tokensUsed.toLocaleString()}</div>
              </div>
              <div className="rounded-lg border border-input bg-secondary p-3">
                <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Est. Cost</div>
                <div className="text-2xl font-bold text-foreground">${result.run.costUsd.toFixed(4)}</div>
              </div>
              <div className="rounded-lg border border-input bg-secondary p-3">
                <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Avg Latency</div>
                <div className="text-2xl font-bold text-foreground">{formatDuration(result.run.avgLatencyMs)}</div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-medium text-foreground">Per-Metric Scores</span>
              </div>
              <div className="grid gap-2">
                {result.metrics.map((m) => (
                  <div
                    key={m.name}
                    className="flex items-center justify-between rounded-lg border border-input bg-secondary p-2"
                  >
                    <span className="text-sm text-foreground">{m.name}</span>
                    <div className="text-right">
                      <span className="font-medium text-foreground">{m.value}</span>
                      <span className="ml-1 text-xs text-muted-foreground">/ 100</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <p className="mt-2 text-[11px] text-muted-foreground">
              Run saved to your workspace. View it in Evaluation Runs to inspect sample-level results.
            </p>
          </CardContent>
          <CardFooter className="border-t border-border/50 p-4 flex justify-end gap-2">
            <Button variant="outline" onClick={() => setStep("Configure")}>
              New Evaluation
            </Button>
            <Button onClick={() => router.push("/runs")}>
              Go to Runs <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </CardFooter>
        </Card>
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
