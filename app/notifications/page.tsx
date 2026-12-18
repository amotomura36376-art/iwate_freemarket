"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Bell, CheckCheck } from "lucide-react";
import { createBrowserClient } from "@supabase/ssr";
import { formatDateTime } from "@/lib/format";

type NotificationItem = {
  id: string;
  item_id: string;
  content: string;
  is_read: boolean;
  created_at: string;
};

export default function NotificationsPage() {
  const router = useRouter();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );

  useEffect(() => {
    async function load() {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        router.push("/login?next=/notifications");
        return;
      }

      const { data } = await supabase
        .from("notifications")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(50);

      setNotifications(data ?? []);
      setLoading(false);
    }
    load();
  }, [router, supabase]);

  async function handleClickNotification(notif: NotificationItem) {
    if (!notif.is_read) {
      await supabase
        .from("notifications")
        .update({ is_read: true })
        .eq("id", notif.id);
    }
    router.push(`/items/${notif.item_id}`);
  }

  async function handleMarkAllRead() {
    const unreadIds = notifications.filter((n) => !n.is_read).map((n) => n.id);
    if (unreadIds.length === 0) return;

    await supabase
      .from("notifications")
      .update({ is_read: true })
      .in("id", unreadIds);

    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
  }

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  return (
    <main className="mx-auto max-w-lg px-4 pb-24 pt-6">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bell className="h-5 w-5 text-pine" />
          <h1 className="text-lg font-bold text-ink">お知らせ</h1>
        </div>
        {unreadCount > 0 && (
          <button
            type="button"
            onClick={handleMarkAllRead}
            className="inline-flex items-center gap-1 rounded-full bg-moss px-3 py-1.5 text-xs font-semibold text-pine-dark hover:opacity-80"
          >
            <CheckCheck className="h-3.5 w-3.5" />
            <span>すべて既読にする</span>
          </button>
        )}
      </div>

      {loading ? (
        <p className="py-10 text-center text-sm text-ink/50">読み込み中...</p>
      ) : notifications.length === 0 ? (
        <div className="rounded-3xl bg-white p-8 text-center ring-1 ring-black/5">
          <p className="text-sm text-ink/60">まだお知らせはありません。</p>
          <p className="mt-1 text-xs text-ink/45">
            購入希望や取引チャットが届くとここに表示されます。
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {notifications.map((notif) => (
            <button
              key={notif.id}
              type="button"
              onClick={() => handleClickNotification(notif)}
              className={`flex w-full items-start gap-3 rounded-2xl p-4 text-left transition ring-1 ring-black/5 ${
                notif.is_read ? "bg-white/70 text-ink/70" : "bg-white font-semibold text-ink shadow-sm"
              }`}
            >
              <span
                className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${
                  notif.is_read ? "bg-transparent" : "bg-red-500"
                }`}
              />
              <div className="min-w-0 flex-1">
                <p className="text-sm leading-snug">{notif.content}</p>
                <p className="mt-1 text-[11px] font-normal text-ink/45">
                  {formatDateTime(notif.created_at)}
                </p>
              </div>
            </button>
          ))}
        </div>
      )}
    </main>
  );
}
