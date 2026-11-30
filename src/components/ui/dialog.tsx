"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

type DialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
  title?: string;
  description?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
};

export function Dialog({
  open,
  onOpenChange,
  children,
  title,
  description,
  size = "md",
  className,
}: DialogProps) {
  if (!open) return null;

  const sizes = { sm: "max-w-[400px]", md: "max-w-[560px]", lg: "max-w-[720px]" };

  return (
    <>
      <div
        className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={() => onOpenChange(false)}
        aria-hidden="true"
      />
      <div
        className={cn(
          "fixed top-1/2 left-1/2 z-50 flex w-full max-w-lg flex-col gap-1 rounded-lg border border-input bg-secondary shadow-lg ring-1 ring-black/20",
          sizes[size],
          className
        )}
        style={{ transform: "translate(-50%, -50%)" }}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? "dialog-title" : undefined}
        aria-describedby={description ? "dialog-description" : undefined}
      >
        <div className="flex items-center justify-between p-4 border-b border-border/50">
          {title && (
            <h2 id="dialog-title" className="text-sm font-semibold text-foreground">
              {title}
            </h2>
          )}
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="rounded-md p-1.5 text-muted-foreground hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label="Close dialog"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>
        <div className="grid gap-3 p-4">
          {description && (
            <p id="dialog-description" className="text-sm text-muted-foreground">
              {description}
            </p>
          )}
          <div className="grid gap-3">{children}</div>
        </div>
        <div className="border-t border-border/50 px-4 py-3" />
      </div>
    </>
  );
}

export function DialogContent({ children, className }: { children?: React.ReactNode; className?: string }) {
  return <div className={cn(className)}>{children}</div>;
}

export function DialogFooter({
  children,
  className,
}: {
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex items-center justify-end gap-2 border-t border-border/50 px-4 py-3",
        className
      )}
    >
      {children}
    </div>
  );
}
