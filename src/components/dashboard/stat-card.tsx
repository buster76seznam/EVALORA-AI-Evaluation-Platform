"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface StatCardProps {
  title: string;
  value: string | number;
  label?: string;
  delta?: { value: number; positive: boolean; label?: string };
  trend?: { label: string; value: number };
  icon?: React.ReactNode;
  onClick?: () => void;
}

export function StatCard({
  title,
  value,
  label,
  delta,
  trend,
  icon,
  onClick,
}: StatCardProps) {
  return (
    <div
      className={cn(
        "rounded-lg border border-input bg-secondary p-5 hover:bg-secondary/80 transition-colors cursor-default",
        onClick && "cursor-pointer"
      )}
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e: React.KeyboardEvent) => { if (e.key === "Enter") onClick(); } : undefined}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          {icon && <span className="shrink-0 rounded-md bg-primary/10 p-1.5 text-primary">{icon}</span>}
          <h3 className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
            {title}
          </h3>
        </div>
        {delta && (
          <div className={`flex items-center gap-1 text-xs font-medium ${delta.positive ? "text-success" : "text-destructive"}`}>
            {delta.positive ? "▲" : "▼"} {delta.value}% <span className="text-muted-foreground">{delta.label ?? "vs last period"}</span>
          </div>
        )}
      </div>
      <div className="mt-2 flex items-baseline gap-1">
        <span className="text-2xl font-bold text-foreground tracking-tight">{value}</span>
        {label && <span className="text-sm text-muted-foreground">{label}</span>}
      </div>
      {trend && (
        <>
          <div className="mt-3 h-1 w-full rounded-full overflow-hidden border border-border/50">
            <div
              className="h-full bg-gradient-to-r from-primary to-primary/40"
              style={{ width: `${Math.min(100, Math.max(0, trend.value))}%` }}
            />
          </div>
          <p className={cn("mt-1 text-[10px] text-muted-foreground", trend.value >= 0 ? "" : "text-destructive")}>
            {trend.label}
          </p>
        </>
      )}
    </div>
  );
}
