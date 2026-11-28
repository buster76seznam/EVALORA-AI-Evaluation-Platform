"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface SwitchProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange"> {
  checked?: boolean;
  onChange?: (checked: boolean) => void;
}

export function Switch({ className, checked = false, onChange, ...props }: SwitchProps) {
  return (
    <div
      className={cn(
        "inline-flex items-center cursor-pointer rounded-full border-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring data-[state=checked]:bg-primary data-[state=unchecked]:bg-input",
        className
      )}
      data-state={checked ? "checked" : "unchecked"}
      role="switch"
      aria-checked={checked}
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={() => {
          const next = !checked;
          onChange?.(next);
        }}
        className="sr-only"
        {...props}
      />
      <span
        className={cn(
          "block h-5 w-9 rounded-full bg-background shadow-sm ring-0 transition-transform data-[state=checked]:translate-x-full",
          checked ? "translate-x-full" : "translate-x-0"
        )}
        aria-hidden="true"
      />
    </div>
  );
}
