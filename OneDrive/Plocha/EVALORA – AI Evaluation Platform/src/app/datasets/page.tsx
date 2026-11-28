"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Search, Plus, Database, Trash2, FileText, Copy, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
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

export default function DatasetsPage() {
  const router = useRouter();
  const { datasets, addDataset, removeDataset } = useAppStore();

  const [search, setSearch] = React.useState("");
  const [categoryFilter, setCategoryFilter] = React.useState("all");
  const [view, setView] = React.useState<"grid" | "table">("grid");
  const [openForm, setOpenForm] = React.useState(false);
  const [deleteId, setDeleteId] = React.useState<string | null>(null);

  const categories = Array.from(new Set(datasets.map((d) => d.category)));

  const filtered = datasets.filter((d) => {
    const matchSearch = d.name.toLowerCase().includes(search.toLowerCase());
    const matchCat = categoryFilter === "all" || d.category === categoryFilter;
    return matchSearch && matchCat;
  });

  const handleDelete = () => {
    if (!deleteId) return;
    removeDataset(deleteId);
    setDeleteId(null);
    toast("Dataset deleted");
  };

  const handleExport = () => {
    const json = JSON.stringify(filtered.map(({ samples, ...rest }) => rest), null, 2);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "evalora-datasets.json";
    a.click();
    URL.revokeObjectURL(url);
    toast("Metadata exported", { description: "Dataset metadata saved as JSON" });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-border/50 pb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">Datasets</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage benchmark datasets and preview their samples.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleExport}
            iconLeft={<FileText className="h-4 w-4" />}
          >
            Export JSON
          </Button>
          <Button onClick={() => setOpenForm(true)} iconLeft={<Plus className="h-4 w-4" />}>
            Add Dataset
          </Button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-12">
        <div className="lg:col-span-3">
          <Card>
            <div className="p-4 space-y-3">
              <div className="flex items-center gap-2 mb-1">
                <Database className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-semibold text-foreground">Filters</span>
              </div>
              <div className="relative w-full">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search datasets…"
                  className="h-9 pl-8 pr-3 text-sm"
                />
              </div>
              <div className="space-y-1 mt-3">
                <label className="text-[10px] uppercase tracking-wider text-muted-foreground">Category</label>
                <div className="flex flex-wrap gap-1">
                  <button
                    type="button"
                    onClick={() => setCategoryFilter("all")}
                    className={cn(
                      "inline-flex items-center rounded-md border px-2.5 py-1 text-xs font-medium transition-colors",
                      categoryFilter === "all"
                        ? "bg-primary border-primary text-primary-foreground"
                        : "border-input bg-secondary text-muted-foreground hover:bg-accent hover:text-foreground"
                    )}
                  >
                    All
                  </button>
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategoryFilter(cat)}
                      className={cn(
                        "inline-flex items-center rounded-md border px-2.5 py-1 text-xs font-medium transition-colors",
                        categoryFilter === cat
                          ? "bg-primary border-primary text-primary-foreground"
                          : "border-input bg-secondary text-muted-foreground hover:bg-accent hover:text-foreground"
                      )}
                    >
                      {CATEGORY_LABELS[cat] ?? cat}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </Card>
        </div>

        <div className="lg:col-span-9">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-foreground">
              {filtered.length} dataset{filtered.length !== 1 ? "s" : ""}
            </span>
            <div className="flex gap-1">
            <button
              type="button"
              onClick={() => setView("grid")}
              aria-pressed={view === "grid"}
              className={cn(
                "rounded-md p-1.5 transition-colors",
                view === "grid" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-accent hover:text-foreground"
              )}
            >
              <Database className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setView("table")}
              aria-pressed={view === "table"}
              className={cn(
                "rounded-md p-1.5 transition-colors",
                view === "table" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-accent hover:text-foreground"
              )}
            >
              <FileText className="h-4 w-4" />
            </button>
          </div>
          </div>

          {view === "grid" ? (
            <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-4">
              {filtered.map((d) => (
                <DatasetCard key={d.id} dataset={d} onSelect={() => router.push(`/datasets/${d.id}`)} />
              ))}
              {filtered.length === 0 && (
                <div className="col-span-full flex flex-col items-center justify-center py-10 text-center">
                  <p className="text-sm text-muted-foreground">No datasets match your filters.</p>
                </div>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="border-b border-border/50 text-[10px] uppercase tracking-wider text-muted-foreground">
                    <th className="text-left px-3 py-3">Dataset</th>
                    <th className="text-left px-3 py-3">Category</th>
                    <th className="text-right px-3 py-3">Samples</th>
                    <th className="text-left px-3 py-3">Created</th>
                    <th className="text-left px-3 py-3">Last Evaluated</th>
                    <th className="text-right px-3 py-3">Type</th>
                    <th className="text-right px-3 py-3 w-24">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((d) => (
                    <tr key={d.id} className="border-b border-border/50 hover:bg-accent/30 transition-colors cursor-pointer group" onClick={() => router.push(`/datasets/${d.id}`)}>
                      <td className="px-3 py-3 text-sm font-medium text-foreground">{d.name}</td>
                      <td className="px-3 py-3 text-sm text-muted-foreground">{CATEGORY_LABELS[d.category] ?? d.category}</td>
                      <td className="px-3 py-3 text-right text-sm text-muted-foreground">{d.sampleCount.toLocaleString()}</td>
                      <td className="px-3 py-3 text-sm text-muted-foreground">{formatRelativeDate(d.createdAt)}</td>
                      <td className="px-3 py-3 text-sm text-muted-foreground">{d.lastEvaluated ? formatRelativeDate(d.lastEvaluated) : "—"}</td>
                      <td className="px-3 py-3 text-right text-sm">
                        <Badge variant={d.userCreated ? "outline" : "secondary"} size="sm">
                          {d.userCreated ? "Custom" : "Seed"}
                        </Badge>
                      </td>
                      <td className="px-3 py-3 text-right">
                        {d.userCreated && (
                          <button
                            type="button"
                            onClick={(e) => { e.stopPropagation(); setDeleteId(d.id); }}
                            className="p-1.5 text-destructive hover:bg-destructive/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            aria-label="Delete dataset"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filtered.length === 0 && (
                <div className="flex flex-col items-center justify-center py-10 text-center">
                  <p className="text-sm text-muted-foreground">No datasets match your filters.</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Add dataset form dialog */}
      <Dialog open={openForm} onOpenChange={setOpenForm} title="Add Dataset" size="md">
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Name</label>
            <Input id="ds-name" defaultValue="" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Category</label>
            <Input id="ds-category" defaultValue="custom" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Sample Count</label>
            <Input id="ds-count" type="number" defaultValue="100" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Description</label>
            <Input id="ds-desc" defaultValue="" />
          </div>
          <p className="text-[11px] text-muted-foreground">
            New datasets are stored locally in your browser and can be deleted at any time.
          </p>
          <div className="flex justify-end gap-2 pt-3">
            <Button variant="outline" onClick={() => setOpenForm(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                const nameEl = document.getElementById("ds-name") as HTMLInputElement | null;
                const catEl = document.getElementById("ds-category") as HTMLInputElement | null;
                const countEl = document.getElementById("ds-count") as HTMLInputElement | null;
                const descEl = document.getElementById("ds-desc") as HTMLInputElement | null;
                const name = nameEl?.value.trim();
                if (!name) return toast("Name is required", { variant: "destructive" });
                addDataset({
                  name,
                  category: catEl?.value || "custom",
                  sampleCount: parseInt(countEl?.value || "100") || 100,
                  description: descEl?.value || "",
                });
                setOpenForm(false);
                toast("Dataset created", { description: `"${name}" added to your workspace.` });
              }}
            >
              Create Dataset
            </Button>
          </div>
        </div>
      </Dialog>

      {/* Delete confirmation dialog */}
      <Dialog open={deleteId !== null} onOpenChange={(open) => open || setDeleteId(null)} title="Delete Dataset" size="sm" description="This will remove the dataset from your workspace. This cannot be undone.">
        <div className="flex justify-end gap-2 pt-3">
          <Button variant="outline" onClick={() => setDeleteId(null)}>
            Cancel
          </Button>
          <Button variant="destructive" onClick={handleDelete}>
            Delete
          </Button>
        </div>
      </Dialog>
    </div>
  );
}

function cn(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(" ");
}

function DatasetCard({
  dataset,
  onSelect,
}: {
  dataset: Dataset;
  onSelect: () => void;
}) {
  return (
    <Card className="cursor-pointer hover:bg-accent/30 transition-colors group" onClick={onSelect}>
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="h-7 w-7 rounded-lg bg-secondary flex items-center justify-center text-[10px] font-bold">
              {dataset.name.charAt(0).toUpperCase()}
            </span>
            <span className="font-medium text-foreground">{dataset.name}</span>
          </div>
          <Badge variant="secondary" size="sm">
            {dataset.userCreated ? "Custom" : "Seed"}
          </Badge>
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Category</span>
            <span className="text-foreground">{CATEGORY_LABELS[dataset.category] ?? dataset.category}</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Samples</span>
            <span className="text-foreground">{dataset.sampleCount.toLocaleString()}</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Created</span>
            <span className="text-foreground text-[11px]">{formatRelativeDate(dataset.createdAt)}</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Last Evaluated</span>
            <span className="text-foreground text-[11px]">
              {dataset.lastEvaluated ? formatRelativeDate(dataset.lastEvaluated) : "—"}
            </span>
          </div>
        </div>
        <Separator className="my-3" />
        <div className="flex justify-end">
          <Button variant="outline" size="sm" onClick={(e) => { e.stopPropagation(); onSelect(); }} iconLeft={<Play className="h-3 w-3" />}>
            Open
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
