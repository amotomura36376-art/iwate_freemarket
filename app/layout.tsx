import type { Metadata } from "next";
import { Suspense } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import { BottomNav, BottomNavFallback } from "@/components/bottom-nav";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "いわてフリマ",
    template: "%s | いわてフリマ",
  },
  description: "岩手大学の学生限定。キャンパス内で手渡しするフリマです。",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ja"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-paper text-ink">
        <div className="mx-auto flex min-h-full w-full max-w-lg flex-col">
          <header className="sticky top-0 z-20 border-b border-black/5 bg-paper/90 px-4 py-3 backdrop-blur">
            <p className="text-[11px] font-semibold tracking-wide text-pine">IWATE UNIVERSITY</p>
            <p className="text-lg font-bold tracking-tight">いわてフリマ</p>
          </header>
          <main className="flex-1 px-4 py-4 pb-28">{children}</main>
          <Suspense fallback={<BottomNavFallback />}>
            <BottomNav />
          </Suspense>
        </div>
      </body>
    </html>
  );
}
