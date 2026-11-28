"use client";

import * as React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

type SelectProps = {
  value: string;
  onValueChange: (value: string) => void;
  options: { label: string; value: string; disabled?: boolean }[];
  placeholder?: string;
  disabled?: boolean;
  className?: string;
};

export function Select({
  value,
  onValueChange,
  options,
  placeholder,
  disabled,
  className,
}: SelectProps) {
  const [open, setOpen] = React.useState(false);
  const [focusedIndex, setFocusedIndex] = React.useState(-1);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const selected = options.find((o) => o.value === value);

  const handleSelect = (opt: { label: string; value: string }) => {
    onValueChange(opt.value);
    setOpen(false);
    setFocusedIndex(-1);
  };

  return (
    <div className="relative w-full">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        disabled={disabled}
        ref={inputRef as React.Ref<HTMLButtonElement>}
        className={cn(
          "inline-flex w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 transition-colors",
          className
        )}
        aria-expanded={open}
        aria-haspopup="listbox"
      >
        <span className="line-clamp-1">{selected?.label ?? placeholder ?? ""}</span>
        <ChevronDown
          className={cn("ml-2 h-4 w-4 shrink-0 text-muted-foreground transition-transform", open && "rotate-180")}
        />
      </button>

      {open && (
        <div
          className="absolute z-50 mt-1 w-full max-h-60 overflow-auto rounded-md border border-input bg-secondary shadow-lg ring-1 ring-black/20"
          role="listbox"
        >
          {options.map((opt, i) => {
            const isDisabled = opt.disabled;
            const isSelected = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={isSelected}
                aria-disabled={isDisabled}
                disabled={isDisabled}
                onClick={() => handleSelect(opt)}
                onMouseEnter={() => setFocusedIndex(i)}
                className={cn(
                  "flex w-full items-center rounded-md px-3 py-2 text-sm outline-none transition-colors",
                  isSelected
                    ? "bg-primary text-primary-foreground"
                    : isDisabled
                      ? "text-muted-foreground/50"
                      : "text-foreground hover:bg-accent",
                  focusedIndex === i ? "bg-accent/50" : ""
                )}
              >
                {opt.label}
                {isSelected && (
                  <span className="ml-auto text-[10px] text-primary font-medium">✓</span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
