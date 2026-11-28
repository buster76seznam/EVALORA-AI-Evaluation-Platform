"use client";

import * as React from "react";
import { Toaster as SonnerToaster, toast as sonnerToast } from "sonner";

export type ToastVariant = "default" | "destructive";

export interface Toast {
  id: string;
  title: string;
  description?: string;
  variant?: ToastVariant;
}

let listeners: Array<(toasts: Toast[]) => void> = [];
let toasts: Toast[] = [];
let idCounter = 0;

export function toast(title: string, opts?: { description?: string; variant?: ToastVariant }): void {
  const id = String(++idCounter);
  const item: Toast = { id, title, description: opts?.description, variant: opts?.variant };
  toasts = [item, ...toasts].slice(0, 5);
  listeners.forEach((fn) => fn(toasts));
  sonnerToast(title, {
    description: opts?.description,
    className:
      opts?.variant === "destructive"
        ? "bg-destructive text-destructive-foreground border border-destructive/30"
        : "bg-secondary text-foreground border border-border/60",
  });
  setTimeout(() => {
    toasts = toasts.filter((t) => t.id !== id);
    listeners.forEach((fn) => fn(toasts));
  }, 4000);
}

export function useToast() {
  const [items, setItems] = React.useState<Toast[]>(toasts);
  React.useEffect(() => {
    listeners.push(setItems);
    return () => {
      listeners = listeners.filter((fn) => fn !== setItems);
    };
  }, []);
  return { toasts: items, toast };
}

export function Toaster() {
  return <SonnerToaster position="bottom-right" richColors closeButton />;
}
