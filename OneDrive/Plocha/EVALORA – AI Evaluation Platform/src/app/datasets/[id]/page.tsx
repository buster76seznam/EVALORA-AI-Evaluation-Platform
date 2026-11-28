"use client";

import * as React from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Copy, Play, Trash2, FileText, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useAppStore } from "@/lib/app-store";
import { formatNumber, formatRelativeDate } from "@/lib/utils";
import { toast } from "@/components/notifications";
import type { Dataset } from "@/types";

const CATEGORY_LABELS: Record<string, string> = {
  knowledge: "Knowledge",
  reasoning: "Reasoning",
  coding: "Coding",
  alignment: "Alignment",
  factuality: "Factuality",
  safety: "Safety",
};

export default function DatasetDetailPage() {
  const router = useRouter();
  const params = useParams();
  const { datasets, removeDataset } = useAppStore();

  const dataset = datasets.find((d) => d.id === (params.id as string));

  if (!dataset) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <h2 className="text-lg font-medium text-foreground">Dataset not found</h2>
        <p className="mt-1 text-sm text-muted-foreground">The dataset does not exist.</p>
        <Link href="/datasets" className="mt-4 inline-flex items-center gap-2 text-primary underline-offset-4 hover:underline">
          <ArrowLeft className="h-4 w-4" /> Back to datasets
        </Link>
      </div>
    );
  }

  const handleDelete = () => {
    if (window.confirm(`Delete dataset "${dataset.name}"?`)) {
      removeDataset(dataset.id);
      router.push("/datasets");
      toast("Dataset deleted");
    }
  };

  const handleExport = () => {
    const json = JSON.stringify({ ...dataset, samples: undefined }, null, 2);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `evalora-${dataset.name.toLowerCase().replace(/\s+/g, "-")}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast("Metadata exported");
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(JSON.stringify(dataset, null, 2));
    toast("Dataset JSON copied");
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between border-b border-border/50 pb-4">
        <Link
          href="/datasets"
          className="inline-flex items-center gap-2 rounded-md border border-input bg-secondary px-3 py-2 text-sm font-medium text-foreground hover:bg-accent transition-colors"
        >
          <ArrowLeft className="h-4 w-4" /> Back to datasets
        </Link>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleExport} iconLeft={<FileText className="h-4 w-4" />}>
            Export JSON
          </Button>
          <Button variant="outline" size="sm" onClick={handleCopy} iconLeft={<Copy className="h-4 w-4" />}>
            Copy JSON
          </Button>
          {dataset.userCreated && (
            <Button variant="destructive" size="sm" onClick={handleDelete} iconLeft={<Trash2 className="h-4 w-4" />}>
              Delete
            </Button>
          )}
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-foreground tracking-tight">{dataset.name}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{dataset.description}</p>
          <div className="mt-4 flex items-center gap-2">
            <Badge variant="secondary">{CATEGORY_LABELS[dataset.category] ?? dataset.category}</Badge>
            <Badge variant={dataset.userCreated ? "outline" : "secondary"} size="sm">
              {dataset.userCreated ? "Custom (local)" : "Seed data"}
            </Badge>
          </div>

          <Separator className="my-6" />

          <div className="grid gap-3 md:grid-cols-3">
            <StatCardInline title="Samples" value={dataset.sampleCount.toLocaleString()} />
            <StatCardInline title="Category" value={CATEGORY_LABELS[dataset.category] ?? dataset.category} />
            <StatCardInline title="Created" value={formatRelativeDate(dataset.createdAt)} />
            <StatCardInline title="Last Evaluated" value={dataset.lastEvaluated ? formatRelativeDate(dataset.lastEvaluated) : "—"} />
          </div>
        </div>

        <div className="w-80 flex-shrink-0">
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-semibold">Actions</CardTitle>
            </CardHeader>
            <CardContent className="p-3 pt-0 space-y-2">
              <Button
                onClick={() => router.push("/runs/new")}
                className="w-full"
                iconLeft={<Play className="h-4 w-4" />}
              >
                Run Evaluation on This Dataset
              </Button>
              <Button variant="outline" onClick={handleRefresh} className="w-full" iconLeft={<RefreshCw className="h-4 w-4" />}>
                Refresh Metadata
              </Button>
              <Button variant="outline" onClick={handleExport} className="w-full" iconLeft={<FileText className="h-4 w-4" />}>
                Export Metadata JSON
              </Button>
              {dataset.userCreated && (
                <Button variant="destructive" onClick={handleDelete} className="w-full" iconLeft={<Trash2 className="h-4 w-4" />}>
                  Delete Dataset
                </Button>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <Separator />

      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-semibold text-foreground">Sample Records</h2>
          <span className="text-xs text-muted-foreground">
            {dataset.samples.length} sample{dataset.samples.length !== 1 ? "s" : ""} preview
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-border/50 text-[10px] uppercase tracking-wider text-muted-foreground">
                <th className="text-left px-3 py-3">Prompt</th>
                <th className="text-left px-3 py-3">Expected Answer</th>
                <th className="text-left px-3 py-3">Category</th>
                <th className="text-left px-3 py-3 w-24">Difficulty</th>
              </tr>
            </thead>
            <tbody>
              {dataset.samples.map((sample) => (
                <tr key={sample.id} className="border-b border-border/50 hover:bg-accent/30 transition-colors">
                  <td className="px-3 py-3 text-sm text-foreground truncate max-w-[260px]">{sample.prompt}</td>
                  <td className="px-3 py-3 text-sm text-muted-foreground truncate max-w-[260px]">{sample.expectedAnswer}</td>
                  <td className="px-3 py-3 text-sm text-muted-foreground truncate">{sample.category}</td>
                  <td className="px-3 py-3 text-sm">
                    <Badge variant="secondary" size="sm">
                      {sample.difficulty}
                    </Badge>
                  </td>
                </tr>
              ))}
              {dataset.samples.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-3 py-8 text-center text-sm text-muted-foreground">
                    No samples available.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function handleRefresh() {
  toast("Metadata refreshed");
}

function StatCardInline({ title, value }: { title: string; value: string | number }) {
  return (
    <div className="rounded-lg border border-input bg-secondary p-3">
      <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">{title}</div>
      <div className="text-lg font-bold text-foreground">{value}</div>
    </div>
  );
}
