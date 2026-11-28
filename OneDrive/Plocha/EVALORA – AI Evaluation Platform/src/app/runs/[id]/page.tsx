"use client";

import * as React from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Copy, Play, StopCircle, CheckCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useAppStore } from "@/lib/app-store";
import { formatDuration, formatCurrency, formatRelativeDate } from "@/lib/utils";
import { toast } from "@/components/notifications";
import type { EvaluationRun, Model, Dataset } from "@/types";

const STATUS_LABELS: Record<string, string> = {
  completed: "Completed",
  running: "Running",
  failed: "Failed",
  queued: "Queued",
};

const STATUS_VARIANTS: Record<string, string> = {
  completed: "success",
  running: "warning",
  failed: "destructive",
  queued: "default",
};

export default function RunDetailPage() {
  const router = useRouter();
  const params = useParams();
  const { runs, models, datasets, updateRun, removeRun } = useAppStore();
  const [isCancelling, setIsCancelling] = React.useState(false);

  const run = runs.find((r) => r.id === (params.id as string));
  const model = models.find((m) => m.id === run?.modelId);
  const dataset = datasets.find((d) => d.id === run?.datasetId);

  if (!run) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <h2 className="text-lg font-medium text-foreground">Run not found</h2>
        <p className="mt-1 text-sm text-muted-foreground">The evaluation run does not exist.</p>
        <Link href="/runs" className="mt-4 inline-flex items-center gap-2 text-primary underline-offset-4 hover:underline">
          <ArrowLeft className="h-4 w-4" /> Back to runs
        </Link>
      </div>
    );
  }

  const handleCancel = () => {
    setIsCancelling(true);
    updateRun(run.id, { status: "failed" });
    setTimeout(() => {
      setIsCancelling(false);
      router.push("/runs");
      toast("Evaluation cancelled");
    }, 600);
  };

  const handleDelete = () => {
    if (window.confirm(`Delete run "${run.name}"?`)) {
      removeRun(run.id);
      router.push("/runs");
      toast("Run deleted");
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between border-b border-border/50 pb-4">
        <Link
          href="/runs"
          className="inline-flex items-center gap-2 rounded-md border border-input bg-secondary px-3 py-2 text-sm font-medium text-foreground hover:bg-accent transition-colors"
        >
          <ArrowLeft className="h-4 w-4" /> Back to runs
        </Link>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => {
            navigator.clipboard.writeText(JSON.stringify(run, null, 2));
            toast("Run JSON copied");
          }} iconLeft={<Copy className="h-4 w-4" />}>
            Export JSON
          </Button>
          <Button variant="destructive" size="sm" onClick={handleDelete} iconLeft={<Play className="h-4 w-4" />} />
        </div>
      </div>

      <h1 className="text-2xl font-bold text-foreground tracking-tight">{run.name}</h1>
      <p className="text-sm text-muted-foreground">
        {model ? model.displayName : run.modelId} ×{" "}
        {dataset ? dataset.name : run.datasetId}
        · {formatRelativeDate(run.createdAt)}
      </p>

      <div className="grid gap-4 md:grid-cols-4">
        <div className="rounded-lg border border-input bg-secondary p-3">
          <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Overall Score</div>
          <div className="text-2xl font-bold text-foreground">{run.overallScore}</div>
          <div className="text-xs text-muted-foreground">/ 100</div>
        </div>
        <div className="rounded-lg border border-input bg-secondary p-3">
          <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Tokens Used</div>
          <div className="text-2xl font-bold text-foreground">{run.tokensUsed.toLocaleString()}</div>
        </div>
        <div className="rounded-lg border border-input bg-secondary p-3">
          <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Est. Cost</div>
          <div className="text-2xl font-bold text-foreground">${run.costUsd.toFixed(4)}</div>
          <div className="text-xs text-muted-foreground">$</div>
        </div>
        <div className="rounded-lg border border-input bg-secondary p-3">
          <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Avg Latency</div>
          <div className="text-2xl font-bold text-foreground">{formatDuration(run.avgLatencyMs)}</div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-4">
        {run.metrics.map((m) => (
          <Card key={m.name} className="p-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-foreground">{m.name}</span>
              <span className="text-xs font-bold text-foreground">{m.value}</span>
            </div>
            <div className="h-1.5 rounded-full bg-secondary/50 overflow-hidden">
              <div className="h-full bg-gradient-to-r from-primary to-primary/40" style={{ width: `${m.value}%` }} />
            </div>
            <p className="mt-1 text-[10px] text-muted-foreground">Weight {Math.round(m.weight * 100)}%</p>
          </Card>
        ))}
      </div>

      <Separator />

      <div className="flex flex-col lg:flex-row gap-4">
        <div className="flex-1">
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-semibold">Execution Timeline</CardTitle>
            </CardHeader>
            <CardContent className="p-3 pt-0">
              <div className="relative pl-4 border-l border-border/50 space-y-4">
                {[
                  { label: "Queued", time: run.createdAt },
                  { label: "Started", time: run.createdAt },
                  { label: "Running", time: run.createdAt },
                  { label: "Completed", time: run.completedAt ?? run.createdAt },
                ].map((step, i) => (
                  <div key={step.label} className="flex items-center gap-3">
                    <div className="h-6 w-6 rounded-full flex items-center justify-center text-[10px] font-bold bg-success border-success text-success-foreground">
                      <CheckCircle className="h-3 w-3" />
                    </div>
                    {i < 3 && <div className="absolute -left-1/2 top-0 bottom-0 w-px bg-border/50" />}
                    <div className="flex flex-col">
                      <div className="text-sm font-medium text-foreground">{step.label}</div>
                      <div className="text-xs text-muted-foreground">{formatRelativeDate(step.time)}</div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="w-80">
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-semibold">Actions</CardTitle>
            </CardHeader>
            <CardContent className="p-3 pt-0 space-y-2">
              {(run.status === "running" || run.status === "queued") && (
                <Button
                  variant="destructive"
                  onClick={handleCancel}
                  disabled={isCancelling}
                  className="w-full"
                  iconLeft={<StopCircle className="h-4 w-4" />}
                >
                  {isCancelling ? "Cancelling…" : "Cancel Evaluation"}
                </Button>
              )}
              {!((run.status === "running" || run.status === "queued")) && (
                <Button
                  onClick={() => router.push("/runs/new")}
                  className="w-full"
                  iconLeft={<Play className="h-4 w-4" />}
                >
                  Run Again
                </Button>
              )}
              <Button
                variant="outline"
                onClick={() => {
                  navigator.clipboard.writeText(JSON.stringify(run, null, 2));
                  toast("Copied to clipboard");
                }}
                className="w-full"
                iconLeft={<Copy className="h-4 w-4" />}
              >
                Export JSON
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base font-semibold">Sample Results</CardTitle>
        </CardHeader>
        <CardContent className="p-3 pt-0 overflow-x-auto">
          <div className="min-w-[700px]">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-b border-border/50 text-[10px] uppercase tracking-wider text-muted-foreground">
                  <th className="text-left px-3 py-2">Prompt</th>
                  <th className="text-left px-3 py-2">Model Output</th>
                  <th className="text-left px-3 py-2">Expected Output</th>
                  <th className="text-right px-3 py-2 w-16">Score</th>
                  <th className="text-right px-3 py-2 w-20">Latency</th>
                </tr>
              </thead>
              <tbody>
                {run.samples.map((sample) => (
                  <tr key={sample.id} className="border-b border-border/50 hover:bg-accent/30 transition-colors">
                    <td className="px-3 py-2 text-sm text-foreground truncate max-w-[220px]">{sample.prompt}</td>
                    <td className="px-3 py-2 text-sm text-foreground truncate max-w-[220px]">{sample.modelOutput}</td>
                    <td className="px-3 py-2 text-sm text-muted-foreground truncate max-w-[200px]">{sample.expectedOutput}</td>
                    <td className="px-3 py-2 text-right">
                      <span className={sample.correct ? "text-success font-medium" : "text-destructive font-medium"}>
                        {(sample.score * 100).toFixed(0)}%
                      </span>
                    </td>
                    <td className="px-3 py-2 text-right text-muted-foreground">{formatDuration(sample.latencyMs)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
