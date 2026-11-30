"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "primary" | "destructive" | "outline" | "ghost" | "link";
  size?: "default" | "sm" | "lg";
  asChild?: boolean;
  iconLeft?: React.ReactNode;
  iconRight?: React.ReactNode;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({
    className,
    variant = "default",
    size = "default",
    asChild = false,
    iconLeft,
    iconRight,
    children,
    ...rest
  },
  ref,
) => {
  const variants = {
    default: "bg-primary text-primary-foreground hover:bg-primary/90 shadow-glow",
    primary: "bg-primary text-primary-foreground hover:bg-primary/90 shadow-glow",
    destructive:
      "bg-destructive text-destructive-foreground hover:bg-destructive/90",
    outline:
      "border border-input hover:bg-accent hover:text-accent-foreground",
    ghost: "hover:bg-accent hover:text-accent-foreground",
    link: "text-primary underline-offset-4 hover:underline",
  };

  const sizes = {
    default: "h-10 px-4 py-2",
    sm: "h-9 rounded-md px-3 text-xs",
    lg: "h-11 rounded-md px-8",
  };

  const base = cn(
    "inline-flex items-center justify-center rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
    variants[variant],
    sizes[size],
    className
  );

  if (asChild) {
    return (
      <span className={base} {...rest}>
        {iconLeft && <span className="mr-2 h-4 w-4 shrink-0">{iconLeft}</span>}
        {children}
        {iconRight && <span className="ml-2 h-4 w-4 shrink-0">{iconRight}</span>}
      </span>
    );
  }

  return (
    <button
      ref={ref}
      className={base}
      {...rest}
    >
      {iconLeft && <span className="mr-2 h-4 w-4 shrink-0">{iconLeft}</span>}
      {children}
      {iconRight && <span className="ml-2 h-4 w-4 shrink-0">{iconRight}</span>}
    </button>
  );
});
Button.displayName = "Button";

export { Button };
