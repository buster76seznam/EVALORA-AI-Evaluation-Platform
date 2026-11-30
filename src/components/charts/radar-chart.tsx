"use client";

import * as React from "react";
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Tooltip,
  ResponsiveContainer,
  type TooltipContentProps,
} from "recharts";
import { cn } from "@/lib/utils";

interface RadarMetric {
  name: string;
  value: number;
}

interface RadarChartProps {
  title: string;
  models: { name: string; color: string; data: RadarMetric[] }[];
  height?: number;
}

export function RadarComparisonChart({ title, models, height = 320 }: RadarChartProps) {
  const categories = models[0]?.data.map((d) => d.name) ?? [];

  const chartData = React.useMemo(() => {
    return categories.map((cat) => {
      const row: Record<string, number | string> = { subject: cat };
      models.forEach((m) => {
        const metric = m.data.find((d) => d.name === cat);
        row[m.name] = metric?.value ?? 0;
      });
      return row;
    });
  }, [models, categories]);

  const maxValue = Math.max(
    ...models.flatMap((m) => m.data.map((d) => d.value)),
    0
  );

  return (
    <div className="w-full">
      <div className="mb-4 text-sm font-semibold text-foreground">{title}</div>
      <ResponsiveContainer width="100%" height={height}>
        <RadarChart
          data={chartData}
          margin={{ top: 40, right: 60, bottom: 40, left: 60 }}
        >
          <defs>
            {models.map((m) => (
              <linearGradient key={m.name} id={`radar-gradient-${m.name}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={m.color} stopOpacity={0.35} />
                <stop offset="100%" stopColor={m.color} stopOpacity={0} />
              </linearGradient>
            ))}
          </defs>
          <PolarGrid stroke="#18181b" />
          <PolarAngleAxis dataKey="subject" tick={{ fontSize: 11, fill: "#71717a" }} />
          <PolarRadiusAxis domain={[0, maxValue]} hide />
          <Tooltip
            content={({ active, payload }: TooltipContentProps) => {
              if (active && payload && payload.length) {
                const entry = payload[0];
                return (
                  <div className="bg-secondary border border-border/60 p-3 rounded-lg shadow-lg text-sm">
                    <div className="mb-2 text-[10px] uppercase tracking-wider text-muted-foreground">
                      {entry.name}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: entry.color }} />
                      <span className="text-foreground font-medium">{entry.value}</span>
                    </div>
                  </div>
                );
              }
              return null;
            }}
          />
          {models.map((m) => (
            <Radar
              key={m.name}
              name={m.name}
              dataKey={m.name}
              stroke={m.color}
              fill={`url(#radar-gradient-${m.name})`}
              fillOpacity={1}
              strokeWidth={2}
              dot={false}
            />
          ))}
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
