import type { Metadata } from "next";
import { Inter } from "next/font/google";
import * as React from "react";
import { Suspense } from "react";
import "./globals.css";
import { AppStoreProvider } from "@/lib/app-store";
import Shell from "./client-shell";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

function ShellSuspenseFallback() {
  return (
    <div className="h-screen flex items-center justify-center bg-background">
      <div className="flex flex-col gap-4 items-center">
        <div className="h-8 w-32 rounded-md bg-secondary animate-pulse" />
        <div className="h-4 w-20 rounded-md bg-secondary/50 animate-pulse" />
      </div>
    </div>
  );
}

export const metadata: Metadata = {
  title: "Evalora — AI Model Evaluation Platform",
  description: "Evaluate, compare, and monitor AI model performance across datasets and benchmarks.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased`}>
        <AppStoreProvider>
          <Suspense fallback={<ShellSuspenseFallback />}>
            <Shell>{children}</Shell>
          </Suspense>
        </AppStoreProvider>
      </body>
    </html>
  );
}
