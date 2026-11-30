export type ModelProvider = "anthropic" | "openai" | "google" | "meta" | "xai" | "cohere";

export interface Model {
  id: string;
  name: string;
  provider: ModelProvider;
  displayName: string;
  overallScore: number;
  accuracy: number;
  reasoning: number;
  instructionFollowing: number;
  factuality: number;
  latencyMs: number;
  costPerEval: number;
  status: "active" | "deprecated" | "beta";
  trend: number; // percentage change vs previous period
  description?: string;
}

export interface Dataset {
  id: string;
  name: string;
  category: string;
  sampleCount: number;
  createdAt: string;
  lastEvaluated?: string;
  description: string;
  samples: DatasetSample[];
  userCreated?: boolean;
}

export interface DatasetSample {
  id: string;
  prompt: string;
  expectedAnswer: string;
  category: string;
  difficulty: "easy" | "medium" | "hard";
}

export type RunStatus = "completed" | "running" | "failed" | "queued";

export interface MetricScore {
  name: string;
  value: number;
  weight: number;
}

export interface EvaluationRun {
  id: string;
  modelId: string;
  datasetId: string;
  name: string;
  status: RunStatus;
  createdAt: string;
  completedAt?: string;
  sampleCount: number;
  overallScore: number;
  metrics: MetricScore[];
  tokensUsed: number;
  costUsd: number;
  avgLatencyMs: number;
  successRate: number;
  samples: RunSample[];
}

export interface RunSample {
  id: string;
  prompt: string;
  modelOutput: string;
  expectedOutput: string;
  score: number;
  correct: boolean;
  latencyMs: number;
}

export interface ChartPoint {
  date: string;
  [key: string]: number | string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
}

export interface Workspace {
  id: string;
  name: string;
  slug: string;
}

export interface Settings {
  workspaceName: string;
  theme: "dark" | "light" | "system";
  defaultMetrics: string[];
  defaultDateRange: "7d" | "30d" | "90d";
}

export interface Toast {
  id: string;
  title: string;
  description?: string;
  variant?: "default" | "destructive";
}
