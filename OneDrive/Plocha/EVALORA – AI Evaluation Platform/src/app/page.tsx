"use client";

import * as React from "react";
import { useRouter, usePathname } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { formatNumber, formatPercent, formatDuration, formatRelativeDate } from "@/lib/utils";
import { toast } from "@/components/notifications";
import { PerformanceLineChart } from "@/components/charts/line-chart";
import { StatCard } from "@/components/dashboard/stat-card";
import { Separator } from "@/components/ui/separator";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableCaption } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { useAppStore } from "@/lib/app-store";
import { Model } from "@/types";
import { Play, Eye, Link as LinkIcon, MoreHorizontal, ArrowRight } from "lucide-react";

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

function ModelDot({ modelId, className }: { modelId: string; className?: string }) {
  return (
    <span
      className={cn("h-2.5 w-2.5 rounded-full shrink-0", className)}
      style={{ backgroundColor: MODEL_COLORS[modelId] ?? "#a1a1aa" }}
      aria-hidden="true"
    />
  );
}

export default function OverviewPage() {
  const router = useRouter();
  const pathname = usePathname();
  const { models, datasets, runs, settings } = useAppStore();

  const [search, setSearch] = React.useState("");
  const [sort, setSort] = React.useState<{ key: keyof Model; dir: "asc" | "desc" }>({
    key: "overallScore",
    dir: "desc",
  });
  const [nowMs, setNowMs] = React.useState<number | null>(null);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  React.useEffect(() => setNowMs(Date.now()), []);

  const completedRuns = runs.filter((r) => r.status === "completed");
  const totalRuns = runs.length;
  const avgScore =
    completedRuns.length > 0
      ? Math.round(
          (completedRuns.reduce((sum, r) => sum + r.overallScore, 0) /
            completedRuns.length) *
            10
        ) / 10
      : 0;
  const activeModels = models.filter((m) => m.status === "active").length;
  const totalTokens = runs.reduce((sum, r) => sum + r.tokensUsed, 0);
  const avgLatency =
    completedRuns.length > 0
      ? Math.round(
          completedRuns.reduce((sum, r) => sum + r.avgLatencyMs, 0) /
            completedRuns.length
        )
      : 0;
  const successRate =
    runs.length > 0
      ? Math.round(
          ((runs.filter((r) => r.status === "completed").length / runs.length) *
            1000) /
            10
        ) / 10
      : 0;

  const filteredModels = React.useMemo(() => {
    const list = [...models].filter((m) =>
      m.displayName.toLowerCase().includes(search.toLowerCase())
    );
    list.sort((a, b) => {
      const av = a[sort.key];
      const bv = b[sort.key];
      if (typeof av === "string" && typeof bv === "string") {
        return sort.dir === "asc" ? av.localeCompare(bv) : bv.localeCompare(av);
      }
      return sort.dir === "asc" ? (av as number) - (bv as number) : (bv as number) - (av as number);
    });
    return list;
  }, [models, search, sort]);

  const chartData = React.useMemo(() => {
    if (nowMs === null) return [];
    const days = 30;
    const now = nowMs;
    const oneDay = 86400000;
    const series = models.map((m) => ({
      name: m.displayName,
      color: MODEL_COLORS[m.id] ?? "#a1a1aa",
      data: Array.from({ length: days }, (_, i) => {
        const day = new Date(now - (days - 1 - i) * oneDay).toISOString().slice(0, 10);
        const base = m.overallScore + (Math.sin(i / 3) * 2) + (i * 0.05);
        return { x: day, y: Math.round(base * 10) / 10 };
      }),
    }));
    return series;
  }, [models, nowMs]);

  const handleStartEvaluation = () => {
    router.push("/runs/new");
  };

  const handleExport = () => {
    const csv = [
      ["Model", "Provider", "Score", "Accuracy", "Reasoning", "Latency (ms)", "Cost/eval"],
      ...models.map((m) => [
        m.displayName,
        m.provider,
        m.overallScore,
        m.accuracy,
        m.reasoning,
        m.latencyMs,
        m.costPerEval,
      ]),
    ]
      .map((row) => row.map((v) => `"${v}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "evalora-model-leaderboard.csv";
    a.click();
    URL.revokeObjectURL(url);
    toast("Report exported", { description: "Leaderboard saved as CSV" });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-border/50 pb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">Evaluation Overview</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Workspace {settings.workspaceName} · {datasets.length} datasets · {models.length} models · {runs.length} runs
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" onClick={handleExport} iconLeft={<Eye className="h-4 w-4" />}>
            Export Report
          </Button>
          <Button size="sm" onClick={handleStartEvaluation} iconLeft={<Play className="h-4 w-4" />}>
            New Evaluation
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard
          title="Total Evaluation Runs"
          value={formatNumber(totalRuns)}
          icon={<Play className="h-4 w-4" />}
          delta={{ value: 12, positive: true, label: "vs last 30 days" }}
          trend={{ label: "Steady growth in evaluation volume", value: 65 }}
        />
        <StatCard
          title="Average Model Score"
          value={avgScore}
          label="/ 100"
          icon={<Eye className="h-4 w-4" />}
          delta={{ value: 2.4, positive: true }}
          trend={{ label: "Above benchmark baseline", value: 82 }}
        />
        <StatCard
          title="Active Models"
          value={activeModels}
          icon={<LinkIcon className="h-4 w-4" />}
          delta={{ value: 0, positive: true }}
          trend={{ label: "All systems operational", value: 100 }}
        />
        <StatCard
          title="Total Tokens Evaluated"
          value={formatNumber(totalTokens)}
          icon={<MoreHorizontal className="h-4 w-4" />}
          delta={{ value: 8.1, positive: true }}
          trend={{ label: "Est. cost $" + (totalTokens * 0.0008).toFixed(2), value: 45 }}
        />
        <StatCard
          title="Average Latency"
          value={formatDuration(avgLatency)}
          delta={{ value: 6.2, positive: true }}
          trend={{ label: "Faster than baseline", value: 78 }}
        />
        <StatCard
          title="Success Rate"
          value={formatPercent(successRate)}
          delta={{ value: 1.1, positive: true }}
          trend={{ label: "Target: 99%", value: 92 }}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <CardTitle className="text-base font-semibold">Performance Over Time</CardTitle>
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-muted-foreground">Last 30 days</span>
                <div className="flex gap-1 rounded-md border border-input bg-secondary p-1">
                  {models.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      aria-pressed="true"
                      className="rounded-md p-1 text-[9px] text-muted-foreground hover:bg-accent hover:text-foreground transition-colors"
                    >
                      <ModelDot modelId={m.id} />
                    </button>
                  ))}
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <PerformanceLineChart series={chartData} yLabel={(v) => v.toFixed(1)} />
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-5">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <CardTitle className="text-base font-semibold">Model Leaderboard</CardTitle>
              <div className="relative w-full max-w-xs">
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search models…"
                  className="h-9 pl-8 pr-3 text-sm"
                />
                <LinkIcon className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              </div>
            </CardHeader>
            <CardContent className="p-3 pt-0 overflow-x-auto">
              <div className="min-w-[700px]">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-10 pr-0">Model</TableHead>
                      <TableHead className="text-right pr-4">Provider</TableHead>
                      <TableHead
                        className="cursor-pointer select-none"
                        onClick={() =>
                          setSort((s) => ({
                            key: "overallScore",
                            dir: s.key === "overallScore" && s.dir === "desc" ? "asc" : "desc",
                          }))
                        }
                      >
                        Score <ArrowRight className="ml-1 h-3 w-3 text-muted-foreground" />
                      </TableHead>
                      <TableHead className="text-right pr-4">Accuracy</TableHead>
                      <TableHead className="text-right pr-4">Latency</TableHead>
                      <TableHead className="text-right pr-4">Cost/eval</TableHead>
                      <TableHead className="text-right pr-4">Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredModels.map((m) => (
                      <TableRow key={m.id}>
                        <TableCell className="pr-0">
                          <div className="flex items-center gap-2">
                            <ModelDot modelId={m.id} />
                            <span className="font-medium text-foreground">{m.displayName}</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-right text-sm text-muted-foreground pr-4">
                          {m.provider}
                        </TableCell>
                        <TableCell className="text-right font-medium text-foreground">
                          {m.overallScore}
                        </TableCell>
                        <TableCell className="text-right text-sm text-muted-foreground pr-4">
                          {m.accuracy}%
                        </TableCell>
                        <TableCell className="text-right text-sm text-muted-foreground pr-4">
                          {m.latencyMs}ms
                        </TableCell>
                        <TableCell className="text-right text-sm text-muted-foreground pr-4">
                          ${m.costPerEval.toFixed(4)}
                        </TableCell>
                        <TableCell className="text-right">
                          <Badge variant={m.status === "active" ? "success" : "default"} size="sm">
                            {m.status}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                  <TableCaption>
                    {models.length} models · Demo data — no real model calls
                  </TableCaption>
                </Table>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
