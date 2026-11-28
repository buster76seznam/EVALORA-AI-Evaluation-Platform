"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Search, Clock, Play, RefreshCw, Filter, ArrowRight, MoreHorizontal, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableCaption } from "@/components/ui/table";
import { Separator } from "@/components/ui/separator";
import { useAppStore } from "@/lib/app-store";
import { formatNumber, formatDuration, formatRelativeDate, formatCurrency } from "@/lib/utils";
import type { EvaluationRun, Model, Dataset, RunStatus } from "@/types";
import { RunDetailDrawer } from "@/components/runs/run-detail-drawer";

const STATUS_LABELS: Record<RunStatus, string> = {
  completed: "Completed",
  running: "Running",
  failed: "Failed",
  queued: "Queued",
};

const STATUS_VARIANTS: Record<RunStatus, "default" | "success" | "warning" | "destructive"> = {
  completed: "success",
  running: "warning",
  failed: "destructive",
  queued: "default",
};

export default function RunsPage() {
  const router = useRouter();
  const { models, datasets, runs } = useAppStore();

  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<RunStatus | "all">("all");
  const [modelFilter, setModelFilter] = React.useState<string | "all">("all");
  const [datasetFilter, setDatasetFilter] = React.useState<string | "all">("all");
  const [sort, setSort] = React.useState<{ key: keyof EvaluationRun; dir: "asc" | "desc" }>({
    key: "createdAt",
    dir: "desc",
  });
  const [page, setPage] = React.useState(1);
  const PAGE_SIZE = 10;
  const [openRunId, setOpenRunId] = React.useState<string | null>(null);

  const filtered = React.useMemo(() => {
    const list = runs.filter((r) => {
      const matchSearch = r.name.toLowerCase().includes(search.toLowerCase());
      const matchStatus = statusFilter === "all" || r.status === statusFilter;
      const matchModel = modelFilter === "all" || r.modelId === modelFilter;
      const matchDataset = datasetFilter === "all" || r.datasetId === datasetFilter;
      return matchSearch && matchStatus && matchModel && matchDataset;
    });
    list.sort((a, b) => {
      const av = a[sort.key];
      const bv = b[sort.key];
      if (typeof av === "string" && typeof bv === "string") {
        return sort.dir === "asc" ? av.localeCompare(bv) : bv.localeCompare(av);
      }
      return sort.dir === "asc" ? (av as number) - (bv as number) : (bv as number) - (av as number);
    });
    return list;
  }, [runs, search, statusFilter, modelFilter, datasetFilter, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const statusChips: { value: RunStatus | "all"; label: string }[] = [
    { value: "all", label: "All" },
    { value: "completed", label: "Completed" },
    { value: "running", label: "Running" },
    { value: "failed", label: "Failed" },
    { value: "queued", label: "Queued" },
  ];

  const modelMap = Object.fromEntries(models.map((m) => [m.id, m]));
  const datasetMap = Object.fromEntries(datasets.map((d) => [d.id, d]));

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-border/50 pb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">Evaluation Runs</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage, inspect, and compare evaluation runs across models and datasets.
          </p>
        </div>
        <Button
          onClick={() => router.push("/runs/new")}
          iconLeft={<Play className="h-4 w-4" />}
        >
          New Evaluation
        </Button>
      </div>

      <div className="grid gap-4 lg:grid-cols-12">
        <div className="lg:col-span-3">
          <Card>
            <div className="p-4 space-y-3">
              <div className="flex items-center gap-2 mb-1">
                <Filter className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-semibold text-foreground">Filters</span>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-wider text-muted-foreground">Status</label>
                <div className="flex flex-wrap gap-1">
                  {statusChips.map(({ value, label }) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setStatusFilter(value)}
                      className={cn(
                        "inline-flex items-center rounded-md border px-2.5 py-1 text-xs font-medium transition-colors",
                        statusFilter === value
                          ? "bg-primary border-primary text-primary-foreground"
                          : "border-input bg-secondary text-muted-foreground hover:bg-accent hover:text-foreground"
                      )}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <Separator className="my-3" />

                <label className="text-[10px] uppercase tracking-wider text-muted-foreground">Model</label>
                <div className="space-y-1">
                  <button
                    type="button"
                    onClick={() => setModelFilter("all")}
                    className={cn("w-full flex items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm transition-colors", modelFilter === "all" ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-accent")}
                  >
                    All models
                  </button>
                  {models.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setModelFilter(m.id)}
                      className={cn("w-full flex items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm transition-colors", modelFilter === m.id ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-accent")}
                    >
                      <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: MODEL_COLORS[m.id] }} />
                      {m.displayName}
                    </button>
                  ))}
                </div>

                <Separator className="my-3" />

                <label className="text-[10px] uppercase tracking-wider text-muted-foreground">Dataset</label>
                <div className="space-y-1">
                  <button
                    type="button"
                    onClick={() => setDatasetFilter("all")}
                    className={cn("w-full flex items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm transition-colors", datasetFilter === "all" ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-accent")}
                  >
                    All datasets
                  </button>
                  {datasets.map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => setDatasetFilter(d.id)}
                      className={cn("w-full flex items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm transition-colors", datasetFilter === d.id ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-accent")}
                    >
                      {d.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </Card>
        </div>

        <div className="lg:col-span-9">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <div className="relative w-full max-w-xs lg:w-auto">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search runs…"
                  className="h-9 pl-8 pr-3 text-sm"
                />
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={STATUS_VARIANTS[statusFilter as RunStatus]} className="hidden sm:inline-block">
                  {statusFilter === "all" ? "All statuses" : STATUS_LABELS[statusFilter]}
                </Badge>
                <span className="text-[11px] text-muted-foreground">{filtered.length} runs</span>
              </div>
            </CardHeader>
            <CardContent className="p-3 pt-0 overflow-x-auto">
              {filtered.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-10 text-center">
                  <p className="text-sm text-muted-foreground">No runs match your filters.</p>
                </div>
              ) : (
                <div className="min-w-[800px]">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-10 pr-0">Run</TableHead>
                        <TableHead className="text-left pr-4">Model</TableHead>
                        <TableHead className="text-left pr-4">Dataset</TableHead>
                        <TableHead
                          className="cursor-pointer select-none text-right pr-4"
                          onClick={() =>
                            setSort((s) => ({
                              key: "createdAt",
                              dir: s.key === "createdAt" && s.dir === "desc" ? "asc" : "desc",
                            }))
                          }
                        >
                          Started
                        </TableHead>
                        <TableHead className="text-right pr-4">Status</TableHead>
                        <TableHead className="text-right pr-4">Score</TableHead>
                        <TableHead className="text-right pr-4">Tokens</TableHead>
                        <TableHead className="text-right pr-4">Cost</TableHead>
                        <TableHead className="text-right w-12">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {current.map((run) => {
                        const model = modelMap[run.modelId];
                        const dataset = datasetMap[run.datasetId];
                        return (
                          <TableRow
                            key={run.id}
                            onClick={() => setOpenRunId(run.id)}
                            className="cursor-pointer"
                          >
                            <TableCell className="pr-0">
                              <div className="flex items-center gap-2">
                                <div className="h-6 w-6 rounded flex items-center justify-center text-[10px] font-medium bg-secondary text-muted-foreground">
                                  {run.id.split("-")[1]?.slice(0, 2).toUpperCase() ?? "R"}
                                </div>
                                <div>
                                  <div className="text-sm font-medium text-foreground">{run.name}</div>
                                  <div className="text-xs text-muted-foreground">{formatRelativeDate(run.createdAt)}</div>
                                </div>
                              </div>
                            </TableCell>
                            <TableCell className="text-left pr-4 text-sm">
                              {model ? model.displayName : run.modelId}
                            </TableCell>
                            <TableCell className="text-left pr-4 text-sm">
                              {dataset ? dataset.name : run.datasetId}
                            </TableCell>
                            <TableCell className="text-right text-xs text-muted-foreground pr-4">
                              {formatRelativeDate(run.createdAt)}
                            </TableCell>
                            <TableCell className="text-right pr-4">
                              <Badge variant={STATUS_VARIANTS[run.status]} size="sm">
                                {STATUS_LABELS[run.status]}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right font-medium text-foreground pr-4">
                              {run.overallScore}
                            </TableCell>
                            <TableCell className="text-right text-sm text-muted-foreground pr-4">
                              {formatNumber(run.tokensUsed)}
                            </TableCell>
                            <TableCell className="text-right text-sm text-muted-foreground pr-4">
                              ${run.costUsd.toFixed(4)}
                            </TableCell>
                            <TableCell className="text-right">
                              <button
                                type="button"
                                onClick={(e) => { e.stopPropagation(); setOpenRunId(run.id); }}
                                className="rounded-md p-1.5 text-muted-foreground hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                aria-label="View details"
                              >
                                <ChevronRight className="h-4 w-4" />
                              </button>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                    <TableCaption>
                      Showing {current.length} of {filtered.length} runs
                    </TableCaption>
                  </Table>
                </div>
              )}
            </CardContent>
            <CardFooter className="border-t border-border/50 px-3 py-2 flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span>Page {page} of {totalPages}</span>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={page === 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="rounded-md p-1.5 text-muted-foreground hover:bg-accent disabled:opacity-50 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  aria-label="Previous page"
                >
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 19l-7-7 7-7" /></svg>
                </button>
                <button
                  type="button"
                  disabled={page === totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="rounded-md p-1.5 text-muted-foreground hover:bg-accent disabled:opacity-50 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  aria-label="Next page"
                >
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5l7 7-7 7" /></svg>
                </button>
              </div>
            </CardFooter>
          </Card>
        </div>
      </div>

      {openRunId && (
        <RunDetailDrawer
          runId={openRunId}
          onClose={() => setOpenRunId(null)}
          models={models}
          datasets={datasets}
        />
      )}
    </div>
  );
}

function cn(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(" ");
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
