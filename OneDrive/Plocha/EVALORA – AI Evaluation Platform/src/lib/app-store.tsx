"use client";

import * as React from "react";
import type {
  Dataset,
  EvaluationRun,
  Model,
  RunStatus,
  Settings,
  Workspace,
} from "@/types";
import {
  seedData,
  freshSeedData,
  persistModels,
  persistDatasets,
  persistRuns,
  persistSettings,
  DEFAULT_SETTINGS,
} from "@/lib/store";

type StoreData = {
  models: Model[];
  datasets: Dataset[];
  runs: EvaluationRun[];
  settings: Settings;
  workspace: Workspace;
  isLoading: boolean;
};

type StoreActions = {
  addModel: (model: Model) => void;
  updateModel: (id: string, patch: Partial<Model>) => void;
  removeModel: (id: string) => void;
  addDataset: (
    dataset: Omit<Dataset, "id" | "createdAt" | "samples" | "userCreated">
  ) => void;
  removeDataset: (id: string) => void;
  addRun: (run: Omit<EvaluationRun, "id">) => void;
  updateRun: (id: string, patch: Partial<EvaluationRun>) => void;
  removeRun: (id: string) => void;
  updateSettings: (patch: Partial<Settings>) => void;
  setTheme: (theme: Settings["theme"]) => void;
  resetDemoData: () => void;
};

type StoreState = StoreData & StoreActions;

const store = React.createContext<StoreState | null>(null);

export function AppStoreProvider({ children }: { children: React.ReactNode }) {
  const emptyData: StoreData = {
    models: [],
    datasets: [],
    runs: [],
    settings: { ...DEFAULT_SETTINGS },
    workspace: { id: "workspace-1", name: "Evalora Workspace", slug: "evalora-workspace" },
    isLoading: true,
  };

  const [data, setData] = React.useState<StoreData>(() => {
    if (typeof window === "undefined") return emptyData;
    const { models, datasets, runs, settings, workspace } = seedData();
    return { models, datasets, runs, settings, workspace, isLoading: false };
  });

  const addModel = React.useCallback((model: Model) => {
    setData((prev) => {
      const next = [...prev.models, model];
      persistModels(next);
      return { ...prev, models: next };
    });
  }, []);

  const updateModel = React.useCallback((id: string, patch: Partial<Model>) => {
    setData((prev) => {
      const next = prev.models.map((m) => (m.id === id ? { ...m, ...patch } : m));
      persistModels(next);
      return { ...prev, models: next };
    });
  }, []);

  const removeModel = React.useCallback((id: string) => {
    setData((prev) => {
      const next = prev.models.filter((m) => m.id !== id);
      persistModels(next);
      return { ...prev, models: next };
    });
  }, []);

  const addDataset = React.useCallback(
    (dataset: Omit<Dataset, "id" | "createdAt" | "samples" | "userCreated">) => {
      const id = `dataset-${Date.now()}`;
      const next: Dataset = {
        ...dataset,
        id,
        createdAt: new Date().toISOString(),
        samples: [],
        userCreated: true,
      };
      setData((prev) => {
        const all = [...prev.datasets, next];
        persistDatasets(all);
        return { ...prev, datasets: all };
      });
    },
    []
  );

  const removeDataset = React.useCallback((id: string) => {
    setData((prev) => {
      const kept = prev.datasets.filter((d) => d.id !== id || !d.userCreated);
      persistDatasets(kept);
      return { ...prev, datasets: kept };
    });
  }, []);

  const addRun = React.useCallback((run: Omit<EvaluationRun, "id">) => {
    const id = `run-${Date.now()}`;
    const next: EvaluationRun = { ...run, id };
    setData((prev) => {
      const all = [next, ...prev.runs];
      persistRuns(all);
      return { ...prev, runs: all };
    });
  }, []);

  const updateRun = React.useCallback((id: string, patch: Partial<EvaluationRun>) => {
    setData((prev) => {
      const next = prev.runs.map((r) => (r.id === id ? { ...r, ...patch } : r));
      persistRuns(next);
      return { ...prev, runs: next };
    });
  }, []);

  const removeRun = React.useCallback((id: string) => {
    setData((prev) => {
      const next = prev.runs.filter((r) => r.id !== id);
      persistRuns(next);
      return { ...prev, runs: next };
    });
  }, []);

  const updateSettings = React.useCallback((patch: Partial<Settings>) => {
    setData((prev) => {
      const next = { ...prev.settings, ...patch };
      persistSettings(next);
      const workspace = { ...prev.workspace, name: next.workspaceName };
      return { ...prev, settings: next, workspace };
    });
  }, []);

  const setTheme = React.useCallback((theme: Settings["theme"]) => {
    setData((prev) => {
      const next = { ...prev.settings, theme };
      persistSettings(next);
      return { ...prev, settings: next };
    });
  }, []);

  const resetDemoData = React.useCallback(() => {
    const { models, datasets, runs, settings } = freshSeedData();
    setData({
      models,
      datasets,
      runs,
      settings,
      workspace: { id: "workspace-1", name: settings.workspaceName, slug: "evalora-workspace" },
      isLoading: false,
    });
  }, []);

  const value: StoreState = {
    ...data,
    addModel,
    updateModel,
    removeModel,
    addDataset,
    removeDataset,
    addRun,
    updateRun,
    removeRun,
    updateSettings,
    setTheme,
    resetDemoData,
  };

  return (
    <store.Provider value={value}>{children}</store.Provider>
  );
}

export function useAppStore() {
  const ctx = React.useContext(store);
  if (!ctx)
    throw new Error("useAppStore must be used within AppStoreProvider");
  return ctx;
}
