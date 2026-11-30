"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface SeparatorProps extends React.HTMLAttributes<HTMLHRElement> {
  orientation?: "horizontal" | "vertical";
  className?: string;
}

const Separator = React.forwardRef<HTMLHRElement, SeparatorProps>(
  ({ className, orientation = "horizontal", ...props }, ref) => {
    const styles = {
      horizontal: "w-full h-[1px] bg-border",
      vertical: "h-full w-[1px] bg-border",
    };

    return (
      <hr
        ref={ref}
        className={cn(styles[orientation], className)}
        {...props}
      />
    );
  }
);
Separator.displayName = "Separator";

export { Separator };
