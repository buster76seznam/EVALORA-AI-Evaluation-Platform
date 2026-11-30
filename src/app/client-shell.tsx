"use client";

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";
import { Sidebar } from "@/components/layout/sidebar";
import { TopNav } from "@/components/layout/top-nav";
import { Toaster } from "@/components/notifications";
import { cn } from "@/lib/utils";
import { AppStoreProvider, useAppStore } from "@/lib/app-store";

const USER = {
  name: "Alex Rivera",
  email: "alex@evalora.dev",
  initials: "AR",
};

export default function ClientShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const [collapsed, setCollapsed] = React.useState(false);
  const [activeId, setActiveId] = React.useState("overview");
  const [searchQuery, setSearchQuery] = React.useState("");
  const [dateRange, setDateRange] = React.useState("30d");
  const { settings, setTheme, updateSettings } = useAppStore();
  const theme = settings.theme;

  const pathname = usePathname();
  const router = useRouter();

  React.useEffect(() => {
    const root = document.documentElement;
    root.classList.remove("light");
    if (theme === "light") {
      root.classList.add("light");
    } else if (theme === "system") {
      const mq = window.matchMedia("(prefers-color-scheme: light)");
      const handler = () => {
        root.classList.toggle("light", mq.matches);
      };
      handler();
      mq.addEventListener("change", handler);
      return () => mq.removeEventListener("change", handler);
    }
  }, [theme]);

  React.useEffect(() => {
    const id = pathname.replace(/\//g, "") || "overview";
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setActiveId(id);
  }, [pathname]);

  const handleItemSelect = (id: string) => {
    setActiveId(id);
    const map: Record<string, string> = {
      overview: "/",
      arena: "/arena",
      runs: "/runs",
      datasets: "/datasets",
      models: "/models",
      analytics: "/analytics",
      settings: "/settings",
    };
    if (map[id]) router.push(map[id]);
  };

  return (
    <AppStoreProvider>
      <div className="flex h-screen overflow-hidden">
        <Toaster />
        <Sidebar
          activeId={activeId}
          onItemSelect={handleItemSelect}
          collapsed={collapsed}
          onCollapseChange={setCollapsed}
          workspaceName={settings.workspaceName}
          onWorkspaceChange={(name) => updateSettings({ workspaceName: name })}
          user={USER}
        />

        <div className={cn("flex flex-col flex-1 overflow-hidden", collapsed ? "ml-16" : "ml-64")}>
          <TopNav
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            dateRange={dateRange}
            onDateRangeChange={setDateRange}
            theme={theme}
            onThemeChange={setTheme}
            notificationsCount={3}
            collapsed={collapsed}
            onToggleSidebar={() => setCollapsed(!collapsed)}
            userName={USER.name}
            userEmail={USER.email}
          />

          <main className="flex-1 overflow-y-auto bg-background p-4 md:p-6 lg:p-8">
            {children}
          </main>
        </div>
      </div>
    </AppStoreProvider>
  );
}
