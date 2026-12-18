"use client";

import Link from "next/link";
import { useActionState } from "react";
import { completeTrade, sendMessage, startTrade } from "@/app/actions/items";
import { formatDateTime } from "@/lib/format";
import type { ActionState, Message } from "@/lib/types";

export function TradePanel({
  itemId,
  role,
  status,
  messages,
  nicknames,
  currentUserId,
}: {
  itemId: string;
  role: "guest" | "seller" | "buyer" | "other";
  status: string;
  messages: Message[];
  nicknames: Record<string, string>;
  currentUserId: string | null;
}) {
  const [tradeState, tradeAction, tradePending] = useActionState(startTrade, null as ActionState);
  const [soldState, soldAction, soldPending] = useActionState(completeTrade, null as ActionState);
  const [chatState, chatAction, chatPending] = useActionState(sendMessage, null as ActionState);
  const canChat = (role === "seller" || role === "buyer") && (status === "trading" || status === "sold");
  const notice = tradeState?.error || tradeState?.message || soldState?.error || soldState?.message;

  return (
    <div className="space-y-4">
      {status === "available" && role === "other" ? (
        <form action={tradeAction}>
          <input type="hidden" name="itemId" value={itemId} />
          <button
            type="submit"
            disabled={tradePending}
            className="h-12 w-full rounded-full bg-pine text-base font-semibold text-white disabled:opacity-60"
          >
            {tradePending ? "処理中..." : "購入希望（取引を開始する）"}
          </button>
        </form>
      ) : null}

      {status === "available" && role === "guest" ? (
        <Link
          href={`/login?next=${encodeURIComponent(`/items/${itemId}`)}`}
          className="flex h-12 items-center justify-center rounded-full bg-pine text-base font-semibold text-white"
        >
          ログインして購入希望を出す
        </Link>
      ) : null}

      {role === "seller" && status === "available" ? (
        <p className="rounded-2xl bg-moss px-4 py-3 text-sm text-pine-dark">あなたの出品です。購入希望が来るとチャットが開きます。</p>
      ) : null}

      {role === "seller" && status === "trading" ? (
        <form action={soldAction}>
          <input type="hidden" name="itemId" value={itemId} />
          <button
            type="submit"
            disabled={soldPending}
            className="h-12 w-full rounded-full bg-ink text-base font-semibold text-white disabled:opacity-60"
          >
            {soldPending ? "更新中..." : "取引完了（SOLD）"}
          </button>
        </form>
      ) : null}

      {status === "trading" && role === "other" ? (
        <p className="rounded-2xl bg-sand px-4 py-3 text-sm">この商品はいま取引中です。</p>
      ) : null}
      {status === "sold" ? (
        <p className="rounded-2xl bg-sand px-4 py-3 text-sm">受け渡しは完了しています。</p>
      ) : null}
      {notice ? <p className="text-sm text-pine-dark">{notice}</p> : null}

      {canChat ? (
        <section className="space-y-3 rounded-3xl bg-white p-4 ring-1 ring-black/5">
          <h2 className="text-sm font-bold">取引チャット</h2>
          <p className="text-xs leading-5 text-ink/55">出品者と購入者だけに表示されています。</p>
          <div className="max-h-80 space-y-2 overflow-y-auto">
            {messages.length === 0 ? (
              <p className="rounded-2xl bg-paper px-3 py-4 text-sm text-ink/55">
                受け渡しの日時と場所の細部をここで相談できます。
              </p>
            ) : (
              messages.map((message) => {
                const mine = message.sender_id === currentUserId;
                return (
                  <div key={message.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                    <div
                      className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm ${
                        mine ? "bg-pine text-white" : "bg-sand text-ink"
                      }`}
                    >
                      <p className={`mb-0.5 text-[11px] font-semibold ${mine ? "text-white/75" : "text-ink/50"}`}>
                        {nicknames[message.sender_id] ?? "学生"}
                      </p>
                      <p className="whitespace-pre-wrap break-words">{message.content}</p>
                      <p className={`mt-1 text-[10px] ${mine ? "text-white/70" : "text-ink/40"}`}>
                        {formatDateTime(message.created_at)}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
          {status === "trading" ? (
            <form action={chatAction} className="flex gap-2">
              <input type="hidden" name="itemId" value={itemId} />
              <label className="min-w-0 flex-1">
                <span className="sr-only">メッセージ</span>
                <input
                  name="content"
                  required
                  maxLength={500}
                  placeholder="メッセージ"
                  className="h-11 w-full rounded-full bg-paper px-4 text-sm outline-none ring-1 ring-black/10 focus:ring-2 focus:ring-pine"
                />
              </label>
              <button
                type="submit"
                disabled={chatPending}
                className="h-11 shrink-0 rounded-full bg-pine px-4 text-sm font-semibold text-white disabled:opacity-60"
              >
                送信
              </button>
            </form>
          ) : (
            <p className="text-xs text-ink/50">取引完了後は閲覧のみです。</p>
          )}
          {chatState?.error ? <p className="text-sm text-trade">{chatState.error}</p> : null}
        </section>
      ) : null}
    </div>
  );
}
