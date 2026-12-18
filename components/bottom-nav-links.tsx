"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, LogIn, LogOut, Plus } from "lucide-react";
import { signOut } from "@/app/actions/auth";

function tabClass(active: boolean) {
  return `flex flex-1 flex-col items-center gap-1 py-1 text-[11px] font-medium ${
    active ? "text-pine" : "text-ink/55"
  }`;
}

export function BottomNavLinks({ loggedIn }: { loggedIn: boolean }) {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 mx-auto max-w-lg border-t border-black/5 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
      <div className="flex items-stretch px-2 py-2">
        <Link href="/" className={tabClass(pathname === "/")}>
          <Home aria-hidden className="h-5 w-5" />
          ホーム
        </Link>
        <Link href="/sell" className={tabClass(pathname === "/sell")}>
          <Plus aria-hidden className="h-5 w-5" />
          出品
        </Link>
        {loggedIn ? (
          <form action={signOut} className="flex-1">
            <button type="submit" className={tabClass(false)}>
              <LogOut aria-hidden className="h-5 w-5" />
              ログアウト
            </button>
          </form>
        ) : (
          <Link href="/login" className={tabClass(pathname === "/login")}>
            <LogIn aria-hidden className="h-5 w-5" />
            ログイン
          </Link>
        )}
      </div>
    </nav>
  );
}
