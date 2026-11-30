"use client";

import * as React from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  type TooltipContentProps,
} from "recharts";
import { cn } from "@/lib/utils";

export interface LineChartSeries {
  name: string;
  color: string;
  data: { x: string | number; y: number }[];
}

interface PerformanceLineChartProps {
  series: LineChartSeries[];
  height?: number;
  yLabel?: (v: number) => string;
  unit?: string;
}

export function PerformanceLineChart({
  series,
  height = 320,
  yLabel,
  unit,
}: PerformanceLineChartProps) {
  const data = React.useMemo(() => {
    const byX = new Map<string | number, Record<string, number | string>>();
    series.forEach((s) => {
      s.data.forEach((p) => {
        if (!byX.has(p.x)) byX.set(p.x, { x: p.x });
        const row = byX.get(p.x)!;
        row[s.name] = p.y;
      });
    });
    return Array.from(byX.values());
  }, [series]);

type TooltipEntry = { dataKey: string; value: number; name: string };

  const tooltipContent = ({ active, payload, label }: TooltipContentProps) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-secondary border border-border/60 p-3 rounded-lg shadow-lg text-sm">
          <div className="mb-2 text-[10px] uppercase tracking-wider text-muted-foreground">{label}</div>
          {payload.map((entry, index) => {
            const s = series.find((s) => s.name === entry.dataKey);
            const value = typeof entry.value === "number" ? entry.value : 0;
            const formatted = yLabel ? yLabel(value) : `${value}${unit ?? ""}`;
            const color = s?.color ?? "#a1a1aa";
            return (
              <div
                key={
                  typeof entry.dataKey === "string" || typeof entry.dataKey === "number"
                    ? entry.dataKey
                    : index
                }
                className="flex items-center gap-2 mb-1"
              >
                <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: color }} />
                <span className="mr-2 text-muted-foreground">{entry.name}</span>
                <span className="ml-auto font-medium text-foreground">{formatted}</span>
              </div>
            );
          })}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="w-full">
      <ResponsiveContainer width="100%" height={height}>
        <LineChart data={data} margin={{ top: 20, right: 20, bottom: 0, left: 0 }}>
          <defs>
            <linearGradient id="color-gradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#a246f8" stopOpacity={0.35} />
              <stop offset="95%" stopColor="#a246f8" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="1 4" stroke="#18181b" vertical={false} />
          <XAxis
            dataKey="x"
            tick={{ fontSize: 11, fill: "#71717a" }}
            axisLine={false}
            tickLine={false}
            tickMargin={8}
          />
          <YAxis hide tick={{ fontSize: 11, fill: "#71717a" }} domain={["auto", "auto"]} />
          <Tooltip content={tooltipContent} cursor={{ strokeDasharray: "3 3", stroke: "#a246f8", opacity: 0.6 }} />
          <Legend verticalAlign="top" align="right" height={36} iconSize={10} iconType="circle" />
          {series.map((s) => (
            <Line
              key={s.name}
              type="natural"
              dataKey={s.name}
              stroke={s.color}
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4 }}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
