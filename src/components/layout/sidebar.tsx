"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Cpu } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";

export interface SidebarProps {
  activeId: string;
  onItemSelect: (id: string) => void;
  collapsed: boolean;
  onCollapseChange: (collapsed: boolean) => void;
  workspaceName: string;
  onWorkspaceChange: (name: string) => void;
  user: { name: string; email: string; initials: string };
}

const NAV_ITEMS = [
  { id: "overview", label: "Overview", href: "/", icon: <LayoutIcon />, shortcut: "⌘1" },
  { id: "arena", label: "Model Arena", href: "/arena", icon: <SparklesIcon />, shortcut: "⌘2" },
  { id: "runs", label: "Evaluation Runs", href: "/runs", icon: <PlayIcon />, shortcut: "⌘3" },
  { id: "datasets", label: "Datasets", href: "/datasets", icon: <DatabaseIcon />, shortcut: "⌘4" },
  { id: "models", label: "Models", href: "/models", icon: <Cpu className="h-4 w-4" />, shortcut: "⌘5" },
  { id: "analytics", label: "Analytics", href: "/analytics", icon: <BarChart3Icon /> },
  { id: "settings", label: "Settings", href: "/settings", icon: <SettingsIcon /> },
];

export function Sidebar({
  activeId,
  onItemSelect,
  collapsed,
  onCollapseChange,
  workspaceName,
  onWorkspaceChange,
  user,
}: SidebarProps) {
  return (
    <aside
      className={cn(
        "fixed inset-y-0 left-0 z-40 flex flex-col border-r border-input bg-secondary/80 backdrop-blur-md transition-all duration-300",
        collapsed ? "w-16" : "w-64"
      )}
    >
      <div className="flex flex-col h-full">
        <div className="flex items-center gap-3 h-14 px-4 shrink-0 border-b border-border/50">
          {collapsed ? (
            <div className="rounded-lg bg-primary/10 p-1.5 text-primary">
              <LayoutIcon />
            </div>
          ) : (
            <>
              <div className="flex items-center gap-1.5">
                <div className="rounded-lg bg-primary/10 p-1 text-primary">
                  <LayoutIcon />
                </div>
                <span className="font-semibold tracking-tight text-foreground">EVALORA</span>
              </div>
              <button
                type="button"
                onClick={() => onCollapseChange(true)}
                className="ml-auto rounded-md p-1.5 text-muted-foreground hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                aria-label="Collapse sidebar"
              >
                <ChevronLeftIcon />
              </button>
            </>
          )}
        </div>

        {!collapsed && (
          <div className="flex-1 px-3 py-4 overflow-y-auto">
            <div className="space-y-1">
              <h3 className="px-4 mb-3 text-[10px] uppercase tracking-wider text-muted-foreground">
                Navigation
              </h3>
              {NAV_ITEMS.map((item) => {
                const active = item.id === activeId;
                return (
                  <a
                    key={item.id}
                    href={item.href}
                    onClick={(e) => {
                      e.preventDefault();
                      onItemSelect(item.id);
                    }}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
                      active
                        ? "bg-primary/10 text-primary border border-primary/20"
                        : "text-muted-foreground hover:bg-accent/50 hover:text-foreground"
                    )}
                  >
                    <span className="shrink-0">{item.icon}</span>
                    <span className="truncate">{item.label}</span>
                    {item.shortcut && (
                      <span className="ml-auto text-[10px] text-muted-foreground/60">
                        {item.shortcut}
                      </span>
                    )}
                  </a>
                );
              })}
            </div>

            <div className="mt-6 space-y-1">
              <h3 className="px-4 mb-3 text-[10px] uppercase tracking-wider text-muted-foreground">
                Workspace
              </h3>
              <button
                type="button"
                onClick={() => {
                  const name = prompt("Workspace name:", workspaceName);
                  if (name) onWorkspaceChange(name);
                }}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-accent/50 transition-colors"
              >
                <span className="shrink-0"><BuildIcon2 /></span>
                <span className="truncate">{workspaceName}</span>
              </button>
            </div>
          </div>
        )}

        <div className="shrink-0 border-t border-border/50 p-3">
          <div className="flex items-center gap-3 px-4 py-2">
            <div className="relative">
              <Avatar initials={user.initials} className="h-9 w-9 border border-border/60" />
            </div>
            {!collapsed && (
              <div className="flex flex-col gap-px min-w-0">
                <span className="text-sm font-medium text-foreground truncate">{user.name}</span>
                <span className="text-[11px] text-muted-foreground truncate">{user.email}</span>
              </div>
            )}
            <div className="ml-auto hidden md:block">
              <button
                type="button"
                className="rounded-md p-1.5 text-muted-foreground hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                aria-label="User menu"
              >
                <ChevronDownIcon />
              </button>
            </div>
          </div>
        </div>
      </div>

      {collapsed && (
        <button
          type="button"
          className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-md p-2 bg-secondary border border-input text-foreground hover:bg-accent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label="Expand sidebar"
          onClick={() => onCollapseChange(false)}
        >
          <ChevronRightIcon />
        </button>
      )}
    </aside>
  );
}

function LayoutIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
    </svg>
  );
}

function SparklesIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a1.998 1.998 0 010-2.828L5.857 5.857M16.343 16.343l-4.243-4.243a1.998 1.998 0 010-2.828L12.1 7.4a1.998 1.998 0 012.828 0l4.244 4.243a1.998 1.998 0 010 2.828L19.171 16.343a1.998 1.998 0 01-2.828 0M20 12l4-4-4-4M4 12l4 4-4 4" />
    </svg>
  );
}

function PlayIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.553.832l3.197-2.132a1 1 0 000-1.664z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}

function DatabaseIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 12a2 2 0 114 0 2 2 0 01-4 0zM7 18a2 2 0 114 0 2 2 0 01-4 0zm6-4a2 2 0 114 0 2 2 0 01-4 0zm-4 6a2 2 0 114 0 2 2 0 01-4 0zm6-10v2a2 2 0 002 2h2a2 2 0 002-2v-2a2 2 0 00-2-2h-2a2 2 0 00-2 2zM7 16h8v2H7z" />
    </svg>
  );
}

function BarChart3Icon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
    </svg>
  );
}

function SettingsIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  );
}

function BuildIcon2() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
    </svg>
  );
}

function ChevronLeftIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 19l-7-7 7-7" />
    </svg>
  );
}

function ChevronRightIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5l7 7-7 7" />
    </svg>
  );
}

function ChevronDownIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 9l-7 7-7-7" />
    </svg>
  );
}
