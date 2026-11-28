"use client";

import * as React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  type TooltipContentProps,
} from "recharts";
import { cn } from "@/lib/utils";

interface BarSeries {
  name: string;
  value: number;
}

export interface MetricBarChartProps {
  data: BarSeries[];
  height?: number;
  valueFormatter?: (v: number) => string;
}

export function MetricBarChart({
  data,
  height = 160,
  valueFormatter,
}: MetricBarChartProps) {
  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <div className="w-full">
      <ResponsiveContainer width="100%" height={height}>
        <BarChart data={data} margin={{ top: 10, right: 10, bottom: 4, left: 4 }}>
          <defs>
            <linearGradient id="bar-gradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#a246f8" />
              <stop offset="100%" stopColor="#7c3aed" />
            </linearGradient>
          </defs>
          <XAxis dataKey="name" hide tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
          <YAxis hide domain={[0, max * 1.15]} />
          <Tooltip
            content={({ active, payload }: TooltipContentProps) => {
              if (active && payload && payload.length) {
                return (
                  <div className="bg-secondary border border-border/60 p-2 rounded-lg shadow-lg text-sm">
                    <div className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">
                      {payload[0].name}
                    </div>
                    <div className="font-medium text-foreground">
                      {valueFormatter
                        ? valueFormatter(payload[0].value as number)
                        : payload[0].value}
                    </div>
                  </div>
                );
              }
              return null;
            }}
          />
          <Bar dataKey="value" fill="url(#bar-gradient)" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
