"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck, RefreshCw, Trash2, Palette, Building2, Settings as SettingsIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useAppStore } from "@/lib/app-store";
import { toast } from "@/components/notifications";
import type { Settings } from "@/types";

const THEMES: { id: "dark" | "light" | "system"; label: string; icon: React.ReactNode }[] = [
  { id: "dark", label: "Dark", icon: <ShieldCheck className="h-4 w-4" /> },
  { id: "light", label: "Light", icon: <Palette className="h-4 w-4" /> },
  { id: "system", label: "System", icon: <SettingsIcon className="h-4 w-4" /> },
];

const DATE_RANGES = ["7d", "30d", "90d"] as const;

const AVAILABLE_METRICS = ["Accuracy", "Reasoning", "Instruction Following", "Factuality", "Safety"];

export default function SettingsPage() {
  const router = useRouter();
  const { settings, workspace, updateSettings, resetDemoData } = useAppStore();

  const [workspaceName, setWorkspaceName] = React.useState(settings.workspaceName);
  const [theme, setTheme] = React.useState(settings.theme);
  const [dateRange, setDateRange] = React.useState(settings.defaultDateRange);
  const [selectedMetrics, setSelectedMetrics] = React.useState<string[]>(settings.defaultMetrics);
  const [openReset, setOpenReset] = React.useState(false);

  const handleSave = () => {
    updateSettings({
      workspaceName,
      theme,
      defaultMetrics: selectedMetrics,
      defaultDateRange: dateRange,
    });
    toast("Settings saved");
  };

  const handleResetDemo = () => {
    resetDemoData();
    setOpenReset(false);
    toast("Demo data reset", { description: "All evaluation data restored to the original seed." });
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between border-b border-border/50 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">Settings</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage your workspace and preferences. Changes are saved locally.
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base font-semibold">Workspace</CardTitle>
        </CardHeader>
        <CardContent className="p-4 pt-0 space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Workspace name</label>
            <Input
              value={workspaceName}
              onChange={(e) => setWorkspaceName(e.target.value)}
              placeholder="Evalora Workspace"
            />
          </div>
          <div className="flex items-center gap-4 text-sm">
            <span className="text-muted-foreground">Workspace ID</span>
            <span className="font-mono text-[11px] text-muted-foreground">{workspace.id}</span>
          </div>
          <div className="text-[11px] text-muted-foreground">
            Renaming the workspace updates the name shown in the sidebar header.
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base font-semibold">Appearance</CardTitle>
        </CardHeader>
        <CardContent className="p-4 pt-0 space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Theme</label>
            <div className="grid gap-2">
              {THEMES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTheme(t.id)}
                  className={cn(
                    "flex items-center gap-3 rounded-lg border p-3 text-left transition-colors",
                    theme === t.id
                      ? "bg-primary/10 border-primary text-primary"
                      : "border-input bg-secondary text-foreground hover:bg-accent/50"
                  )}
                >
                  <span className="shrink-0">{t.icon}</span>
                  <span className="font-medium">{t.label}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-foreground">Default chart date range</span>
              <Select
                value={dateRange}
                onValueChange={(v) => setDateRange(v as (typeof DATE_RANGES)[number])}
                options={DATE_RANGES.map((r) => ({ label: r.toUpperCase(), value: r }))}
                className="w-32 h-9"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base font-semibold">Default Evaluation Metrics</CardTitle>
          <CardDescription>
            Metrics pre-selected when creating a new evaluation run.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-4 pt-0 space-y-3">
          <div className="grid gap-2">
            {AVAILABLE_METRICS.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() =>
                  setSelectedMetrics((prev) =>
                    prev.includes(m) ? prev.filter((x) => x !== m) : [...prev, m]
                  )
                }
                className={cn(
                  "flex items-center justify-between rounded-lg border px-3 py-2 text-sm transition-colors",
                  selectedMetrics.includes(m)
                    ? "bg-primary/10 border-primary text-primary"
                    : "border-input bg-secondary text-foreground hover:bg-accent/50"
                )}
              >
                <span>{m}</span>
                {selectedMetrics.includes(m) && (
                  <span className="text-primary">✓</span>
                )}
              </button>
            ))}
          </div>
          <p className="text-[11px] text-muted-foreground">
            Select at least one metric.
          </p>
        </CardContent>
        <CardFooter className="border-t border-border/50 p-4 flex justify-between gap-2">
          <Button variant="outline" disabled={selectedMetrics.length === 0} onClick={handleSave}>
            Save Changes
          </Button>
        </CardFooter>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base font-semibold">Danger Zone</CardTitle>
        </CardHeader>
        <CardContent className="p-4 pt-0 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-medium text-foreground">Reset Demo Data</h3>
              <p className="text-[11px] text-muted-foreground">
                Restore all models, datasets, and evaluation runs to the original seed data.
                Custom datasets and runs will be removed.
              </p>
            </div>
            <Button variant="destructive" onClick={() => setOpenReset(true)}>
              Reset
            </Button>
          </div>
        </CardContent>
      </Card>

      <Dialog
        open={openReset}
        onOpenChange={setOpenReset}
        title="Reset Demo Data"
        description="This will replace all models, datasets, and evaluation runs with the original seed data. Local customizations will be lost."
        size="md"
      >
        <div className="flex justify-end gap-2 pt-3">
          <Button variant="outline" onClick={() => setOpenReset(false)}>
            Cancel
          </Button>
          <Button variant="destructive" onClick={handleResetDemo}>
            Reset Data
          </Button>
        </div>
      </Dialog>
    </div>
  );
}

function cn(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(" ");
}
