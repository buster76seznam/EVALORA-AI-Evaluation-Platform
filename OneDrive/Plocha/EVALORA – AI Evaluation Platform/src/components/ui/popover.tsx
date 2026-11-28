"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

type PopoverProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
  align?: "start" | "center" | "end";
  className?: string;
};

export function Popover({
  open,
  onOpenChange,
  children,
  align = "start",
  className,
}: PopoverProps) {
  if (!open) return null;

  return (
    <div
      className={cn(
        "fixed z-50 flex flex-col gap-1 rounded-md border border-input bg-secondary shadow-lg ring-1 ring-black/20",
        align === "start" ? "origin-top-left" : align === "end" ? "origin-top-right" : "origin-top",
        className
      )}
      role="menu"
    >
      <div className="py-1">{children}</div>
    </div>
  );
}

export type { PopoverProps };
