"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Home, PlusCircle, User } from "lucide-react";
import { createBrowserClient } from "@supabase/ssr";

export function BottomNav() {
  const pathname = usePathname();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const supabase = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    );

    async function fetchUserAndNotifications() {
      const { data } = await supabase.auth.getUser();
      const user = data.user;
      setIsLoggedIn(!!user);

      if (user) {
        const { count } = await supabase
          .from("notifications")
          .select("*", { count: "exact", head: true })
          .eq("user_id", user.id)
          .eq("is_read", false);
        setUnreadCount(count ?? 0);
      } else {
        setUnreadCount(0);
      }
    }

    fetchUserAndNotifications();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsLoggedIn(!!session?.user);
      if (!session?.user) setUnreadCount(0);
    });

    return () => subscription.unsubscribe();
  }, [pathname]);

  const navItems = [
    { href: "/", label: "ホーム", icon: Home, badge: 0 },
    { href: "/sell", label: "出品", icon: PlusCircle, badge: 0 },
    ...(isLoggedIn
      ? [{ href: "/notifications", label: "お知らせ", icon: Bell, badge: unreadCount }]
      : []),
    {
      href: isLoggedIn ? "/mypage" : "/login",
      label: isLoggedIn ? "マイページ" : "ログイン",
      icon: User,
      badge: 0,
    },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-black/10 bg-paper/95 backdrop-blur">
      <div className="mx-auto flex max-w-lg items-center justify-around py-2">
        {navItems.map(({ href, label, icon: Icon, badge }) => {
          const isActive = pathname === href;
          return (
            <Link
              key={label}
              href={href}
              className={`relative flex flex-col items-center gap-1 px-4 py-1 text-xs font-semibold transition-colors ${
                isActive ? "text-pine" : "text-ink/50 hover:text-ink"
              }`}
            >
              <div className="relative">
                <Icon className="h-5 w-5" />
                {badge > 0 && (
                  <span className="absolute -right-2 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                    {badge > 99 ? "99+" : badge}
                  </span>
                )}
              </div>
              <span>{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

export function BottomNavFallback() {
  return <div className="h-14 border-t border-black/10 bg-paper" />;
}

export default BottomNav;
