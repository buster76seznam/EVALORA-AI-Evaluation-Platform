"use client";

import * as React from "react";
import { Search, Bell, Sun, Moon, Monitor, Menu, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { usePathname, useRouter } from "next/navigation";

export interface TopNavProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  dateRange: string;
  onDateRangeChange: (value: string) => void;
  theme: "dark" | "light" | "system";
  onThemeChange: (theme: "dark" | "light" | "system") => void;
  notificationsCount: number;
  collapsed: boolean;
  onToggleSidebar: () => void;
  userName: string;
  userEmail: string;
}

const DATE_RANGES = ["7d", "30d", "90d", "1y"];

export function TopNav({
  searchQuery,
  onSearchChange,
  dateRange,
  onDateRangeChange,
  theme,
  onThemeChange,
  notificationsCount,
  collapsed,
  onToggleSidebar,
  userName,
  userEmail,
}: TopNavProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = React.useState(false);

  return (
    <nav className="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-2 border-b border-border/50 bg-background/80 backdrop-blur-md px-4">
      {collapsed ? null : (
        <button
          type="button"
          className="rounded-md p-1.5 text-muted-foreground hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:hidden"
          aria-label="Open navigation"
          onClick={onToggleSidebar}
        >
          <Menu className="h-5 w-5" />
        </button>
      )}

      <div className="flex-1 flex items-center justify-between">
        <div className="hidden md:flex items-center gap-4">
          <div className="relative w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  router.push(`/search?q=${encodeURIComponent(searchQuery)}`);
                }
              }}
              placeholder="Search models, runs, datasets…"
              className="pl-10 pr-4 h-9 w-full text-sm"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 md:gap-3">
          <div className="hidden flex items-center gap-2 lg:flex">
            <label className="text-[11px] uppercase tracking-wider text-muted-foreground">Date range</label>
            <div className="flex items-center gap-1 rounded-md border border-input bg-background px-2 py-1">
              {DATE_RANGES.map((range) => (
                <button
                  key={range}
                  type="button"
                  onClick={() => onDateRangeChange(range)}
                  className={cn(
                    "rounded-md px-2 py-1 text-xs transition-colors",
                    dateRange === range
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-accent hover:text-foreground"
                  )}
                >
                  {range === "1y" ? "1 year" : range.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                const next = theme === "dark" ? "light" : theme === "light" ? "system" : "dark";
                onThemeChange(next);
              }}
              className="rounded-md p-1.5 text-muted-foreground hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              aria-label={theme === "dark" ? "Switch to light theme" : theme === "light" ? "Use system theme" : "Use dark theme"}
            >
              {theme === "dark" ? (
                <Sun className="h-5 w-5" />
              ) : theme === "light" ? (
                <Monitor className="h-5 w-5" />
              ) : (
                <Moon className="h-5 w-5" />
              )}
            </button>

            <button
              type="button"
              className="relative rounded-md p-1.5 text-muted-foreground hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              aria-label={`Notifications (${notificationsCount})`}
              onClick={() => setOpen(true)}
            >
              <Bell className="h-5 w-5" />
              {notificationsCount > 0 && (
                <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-destructive text-destructive-foreground text-[10px]">
                  {notificationsCount > 9 ? "9+" : notificationsCount}
                </span>
              )}
            </button>

            <div className="relative inline-block">
              <button
                type="button"
                onClick={() => setOpen(true)}
                className="flex items-center gap-2 rounded-md p-1.5 text-muted-foreground hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                aria-label="User profile"
              >
                <Avatar initials={userName.split(" ").map((n) => n[0]).join("")} className="h-8 w-8" />
                <span className="hidden md:block text-sm font-medium text-foreground">{userName}</span>
                <ChevronDownIcon className="h-4 w-4 text-muted-foreground" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}

function ChevronDownIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="16"
      height="16"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      className={cn("h-4 w-4", className)}
    >
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 9l-7 7-7-7" />
    </svg>
  );
}
