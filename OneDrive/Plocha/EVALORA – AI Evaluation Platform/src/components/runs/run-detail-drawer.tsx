"use client";

import * as React from "react";
import {
  Clock,
  Play,
  StopCircle,
  RefreshCw,
  CheckCircle,
  XCircle,
  AlertCircle,
  Loader2,
  Copy,
  BarChart3,
} from "lucide-react";
import { Drawer } from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useAppStore } from "@/lib/app-store";
import { formatDuration, formatCurrency, formatRelativeDate } from "@/lib/utils";
import type { EvaluationRun, Model, Dataset } from "@/types";
import { toast } from "@/components/notifications";

const STATUS_ICONS: Record<string, React.ReactNode> = {
  completed: <CheckCircle className="h-5 w-5 text-success" />,
  running: <Loader2 className="h-5 w-5 animate-spin text-warning" />,
  failed: <AlertCircle className="h-5 w-5 text-destructive" />,
  queued: <Clock className="h-5 w-5 text-muted-foreground" />,
};

export function RunDetailDrawer({
  runId,
  onClose,
  models,
  datasets,
}: {
  runId: string;
  onClose: () => void;
  models: Model[];
  datasets: Dataset[];
}) {
  const { runs, updateRun, removeRun } = useAppStore();
  const run = runs.find((r) => r.id === runId);
  const model = models.find((m) => m.id === run?.modelId);
  const dataset = datasets.find((d) => d.id === run?.datasetId);
  const [isCancelling, setIsCancelling] = React.useState(false);

  if (!run) return null;

  const isRunning = run.status === "running" || run.status === "queued";

  const handleCancel = () => {
    setIsCancelling(true);
    updateRun(run.id, { status: "failed" });
    setTimeout(() => {
      setIsCancelling(false);
      onClose();
      toast("Evaluation cancelled", { description: `Run ${run.name} was stopped.` });
    }, 800);
  };

  const handleDelete = () => {
    if (window.confirm(`Delete evaluation run "${run.name}"?`)) {
      removeRun(run.id);
      onClose();
      toast("Run deleted");
    }
  };

  const handleRetry = () => {
    window.location.href = "/runs/new";
  };

  return (
    <Drawer
      open={true}
      onOpenChange={(open) => open || onClose()}
      side="right"
      size="lg"
    >
      <div className="flex flex-col h-full overflow-y-auto">
        <div className="px-4 py-3 border-b border-border/50 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-foreground">{run.name}</h2>
            <p className="text-xs text-muted-foreground">
              {run.id} · {model ? model.displayName : run.modelId} ×{" "}
              {dataset ? dataset.name : run.datasetId}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1">
              {STATUS_ICONS[run.status]}
              <span className="text-xs font-medium text-foreground">
                {run.status.charAt(0).toUpperCase() + run.status.slice(1)}
              </span>
            </div>
            <div className="flex items-center gap-1">
              <span className="text-xs text-muted-foreground">Updated</span>
              <span className="text-xs font-medium text-foreground">
                {formatRelativeDate(run.createdAt)}
              </span>
            </div>
          </div>
        </div>

        <div className="p-4 space-y-6">
          {/* Overview metrics */}
          <div className="grid gap-3 md:grid-cols-3">
            <div className="rounded-lg border border-input bg-secondary p-3">
              <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Overall Score</div>
              <div className="text-2xl font-bold text-foreground">{run.overallScore}</div>
            </div>
            <div className="rounded-lg border border-input bg-secondary p-3">
              <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Tokens Used</div>
              <div className="text-2xl font-bold text-foreground">{run.tokensUsed.toLocaleString()}</div>
            </div>
            <div className="rounded-lg border border-input bg-secondary p-3">
              <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Est. Cost</div>
              <div className="text-2xl font-bold text-foreground">${run.costUsd.toFixed(4)}</div>
            </div>
            <div className="rounded-lg border border-input bg-secondary p-3">
              <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Avg Latency</div>
              <div className="text-2xl font-bold text-foreground">{formatDuration(run.avgLatencyMs)}</div>
            </div>
            <div className="rounded-lg border border-input bg-secondary p-3">
              <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Success Rate</div>
              <div className="text-2xl font-bold text-foreground">{run.successRate}%</div>
            </div>
            <div className="rounded-lg border border-input bg-secondary p-3">
              <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Samples</div>
              <div className="text-2xl font-bold text-foreground">{run.sampleCount}</div>
            </div>
          </div>

          <Separator />

          {/* Per-metric scores */}
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
            {run.metrics.map((metric) => (
              <Card key={metric.name} className="p-3">
                <div className="flex items-center justify-between mb-2">
                  <div className="text-xs font-medium text-foreground">{metric.name}</div>
                  <div className="text-xs font-bold text-foreground">{metric.value}</div>
                </div>
                <div className="h-1.5 rounded-full bg-secondary/50 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-primary to-primary/40"
                    style={{ width: `${metric.value}%` }}
                  />
                </div>
                <div className="mt-1 text-[10px] text-muted-foreground">
                  Weight {Math.round(metric.weight * 100)}%
                </div>
              </Card>
            ))}
          </div>

          <Separator />

          {/* Execution timeline */}
          <div className="space-y-1">
            <h3 className="text-sm font-semibold text-foreground">Execution Timeline</h3>
            <div className="relative pl-4 border-l border-border/50">
              {[
                { label: "Queued", time: run.createdAt, status: "queued" },
                { label: "Started", time: run.createdAt, status: run.status === "queued" ? "pending" : "completed" },
                {
                  label: "Running",
                  time: run.status !== "queued" ? run.createdAt : null,
                  status: run.status === "running" ? "running" : run.status === "completed" ? "completed" : "pending",
                },
                {
                  label: "Completed",
                  time: run.completedAt,
                  status: run.status === "completed" ? "completed" : "pending",
                },
              ].map((step, i) => (
                <div key={step.label} className="flex items-center gap-3 py-2">
                  <div
                    className={cn(
                      "relative z-10 h-6 w-6 rounded-full flex items-center justify-center text-[10px] font-bold border",
                      step.status === "completed"
                        ? "bg-success text-success-foreground border-success"
                        : step.status === "running"
                          ? "bg-warning text-warning-foreground border-warning animate-pulse"
                          : "bg-secondary text-muted-foreground border-border/60"
                    )}
                  >
                    {step.status === "completed" ? (
                      <CheckCircle className="h-3 w-3" />
                    ) : step.status === "running" ? (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    ) : (
                      step.label.charAt(0)
                    )}
                  </div>
                  {i < 3 && (
                    <div className="absolute -left-1/2 top-6 bottom-6 w-px bg-border/50" />
                  )}
                  <div className="flex flex-col">
                    <div className="text-sm font-medium text-foreground">{step.label}</div>
                    <div className="text-xs text-muted-foreground">
                      {step.time ? formatRelativeDate(step.time) : "—"}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <Separator />

          {/* Sample results */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-foreground">Sample Results</h3>
              <span className="text-xs text-muted-foreground">
                {run.samples.length} of {run.sampleCount} samples shown
              </span>
            </div>
            <div className="rounded-lg border border-input bg-secondary overflow-hidden">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="border-b border-border/50 text-[9px] uppercase tracking-wider text-muted-foreground">
                    <th className="text-left px-3 py-2">Prompt</th>
                    <th className="text-left px-3 py-2">Model Output</th>
                    <th className="text-left px-3 py-2">Expected</th>
                    <th className="text-right px-3 py-2 w-16">Score</th>
                    <th className="text-right px-3 py-2 w-16">Latency</th>
                  </tr>
                </thead>
                <tbody>
                  {run.samples.map((sample) => (
                    <tr key={sample.id} className="border-b border-border/50 hover:bg-accent/30 transition-colors">
                      <td className="px-3 py-2 text-sm text-foreground truncate max-w-[200px]">
                        {sample.prompt}
                      </td>
                      <td className="px-3 py-2 text-sm text-foreground truncate max-w-[200px]">
                        {sample.modelOutput}
                      </td>
                      <td className="px-3 py-2 text-sm text-muted-foreground truncate max-w-[160px]">
                        {sample.expectedOutput}
                      </td>
                      <td className="px-3 py-2 text-right">
                        <span
                          className={cn(
                            "inline-block px-2 py-0.5 rounded text-[10px] font-medium border",
                            sample.correct ? "bg-success/10 text-success border-success/20" : "bg-destructive/10 text-destructive border-destructive/20"
                          )}
                        >
                          {(sample.score * 100).toFixed(0)}%
                        </span>
                      </td>
                      <td className="px-3 py-2 text-right text-muted-foreground">
                        {formatDuration(sample.latencyMs)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="border-t border-border/50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {isRunning && (
            <Button
              variant="destructive"
              onClick={handleCancel}
              disabled={isCancelling}
              className="w-full sm:w-auto"
              iconLeft={<StopCircle className="h-4 w-4" />}
            >
              {isCancelling ? "Cancelling…" : "Cancel Evaluation"}
            </Button>
          )}
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Button variant="outline" size="sm" onClick={handleRetry} iconLeft={<RefreshCw className="h-4 w-4" />}>
              Run Again
            </Button>
            <Button variant="outline" size="sm" onClick={handleDelete} iconLeft={<XCircle className="h-4 w-4" />}>
              Delete
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                navigator.clipboard.writeText(JSON.stringify(run, null, 2));
                toast("Run JSON copied to clipboard");
              }}
              iconLeft={<Copy className="h-4 w-4" />}
            >
              Export JSON
            </Button>
          </div>
        </div>
      </div>
    </Drawer>
  );
}

function cn(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(" ");
}
