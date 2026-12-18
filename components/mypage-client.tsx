"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Pencil, Check, X, FileText, ChevronRight } from "lucide-react";
import { createBrowserClient } from "@supabase/ssr";

type ItemSummary = {
  id: string;
  title: string;
  price: number;
  pickup_location: string;
  status: string;
};

type Props = {
  userId: string;
  initialNickname: string;
  sellingItems: ItemSummary[];
  buyingItems: ItemSummary[];
};

export function MyPageClient({
  userId,
  initialNickname,
  sellingItems,
  buyingItems,
}: Props) {
  const router = useRouter();
  const [nickname, setNickname] = useState(initialNickname);
  const [isEditing, setIsEditing] = useState(false);
  const [draftName, setDraftName] = useState(initialNickname);
  const [saving, setSaving] = useState(false);

  const [activeTab, setActiveTab] = useState<"trading" | "selling" | "completed">("trading");

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );

  async function handleSaveNickname(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = draftName.trim();
    if (!trimmed || trimmed.length > 30) {
      alert("ニックネームは1〜30文字で入力してください。");
      return;
    }
    setSaving(true);
    const { error } = await supabase
      .from("profiles")
      .update({ nickname: trimmed })
      .eq("id", userId);
    setSaving(false);

    if (error) {
      alert(`更新に失敗しました: ${error.message}`);
      return;
    }
    setNickname(trimmed);
    setIsEditing(false);
    router.refresh();
  }

  const tradingList = [
    ...sellingItems
      .filter((i) => i.status === "trading")
      .map((i) => ({ ...i, roleLabel: "出品中・取引対応" })),
    ...buyingItems
      .filter((i) => i.status === "trading")
      .map((i) => ({ ...i, roleLabel: "購入希望・取引中" })),
  ];
  const availableSellingList = sellingItems.filter((i) => i.status === "available");
  const completedList = [
    ...sellingItems
      .filter((i) => i.status === "sold")
      .map((i) => ({ ...i, roleLabel: "売却済み" })),
    ...buyingItems
      .filter((i) => i.status === "sold")
      .map((i) => ({ ...i, roleLabel: "購入済み" })),
  ];

  return (
    <div className="space-y-6">
      {/* ニックネーム編集エリア */}
      <div className="rounded-3xl border border-black/5 bg-white p-4 shadow-sm">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-ink/60">表示ニックネーム</span>
          {!isEditing && (
            <button
              type="button"
              onClick={() => {
                setDraftName(nickname);
                setIsEditing(true);
              }}
              className="inline-flex items-center gap-1 rounded-full bg-paper px-3 py-1 text-xs font-semibold text-pine hover:bg-moss"
            >
              <Pencil className="h-3 w-3" />
              <span>変更する</span>
            </button>
          )}
        </div>

        {isEditing ? (
          <form onSubmit={handleSaveNickname} className="mt-2 flex items-center gap-2">
            <input
              type="text"
              value={draftName}
              onChange={(e) => setDraftName(e.target.value)}
              maxLength={30}
              required
              className="h-10 flex-1 rounded-full bg-paper px-3.5 text-sm font-bold outline-none ring-1 ring-pine"
              placeholder="新しいニックネーム"
            />
            <button
              type="submit"
              disabled={saving}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-pine text-white disabled:opacity-50"
              aria-label="保存"
            >
              <Check className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-black/5 text-ink/60"
              aria-label="キャンセル"
            >
              <X className="h-4 w-4" />
            </button>
          </form>
        ) : (
          <p className="mt-1 text-base font-bold text-ink">{nickname}</p>
        )}
      </div>

      {/* 実績サマリーカード（3列） */}
      <div className="grid grid-cols-3 gap-2.5">
        <div className="rounded-2xl border border-black/5 bg-white p-3.5 text-center shadow-sm">
          <p className="text-[11px] font-semibold text-ink/55">取引中</p>
          <p className="mt-1 text-xl font-extrabold text-amber-600">{tradingList.length}</p>
        </div>
        <div className="rounded-2xl border border-black/5 bg-white p-3.5 text-center shadow-sm">
          <p className="text-[11px] font-semibold text-ink/55">出品中</p>
          <p className="mt-1 text-xl font-extrabold text-pine">{availableSellingList.length}</p>
        </div>
        <div className="rounded-2xl border border-black/5 bg-white p-3.5 text-center shadow-sm">
          <p className="text-[11px] font-semibold text-ink/55">成約・購入済</p>
          <p className="mt-1 text-xl font-extrabold text-ink">{completedList.length}</p>
        </div>
      </div>

      {/* 取引ステータス別タブ切り替え */}
      <section className="space-y-3">
        <div className="flex rounded-full bg-black/5 p-1">
          <button
            type="button"
            onClick={() => setActiveTab("trading")}
            className={`flex-1 rounded-full py-2 text-xs font-bold transition ${
              activeTab === "trading" ? "bg-white text-ink shadow-sm" : "text-ink/55 hover:text-ink"
            }`}
          >
            取引中 ({tradingList.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("selling")}
            className={`flex-1 rounded-full py-2 text-xs font-bold transition ${
              activeTab === "selling" ? "bg-white text-ink shadow-sm" : "text-ink/55 hover:text-ink"
            }`}
          >
            出品中 ({availableSellingList.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("completed")}
            className={`flex-1 rounded-full py-2 text-xs font-bold transition ${
              activeTab === "completed" ? "bg-white text-ink shadow-sm" : "text-ink/55 hover:text-ink"
            }`}
          >
            完了・購入 ({completedList.length})
          </button>
        </div>

        {/* タブごとの商品リスト表示 */}
        {activeTab === "trading" &&
          (tradingList.length > 0 ? (
            <div className="space-y-2">
              {tradingList.map((item) => (
                <Link
                  key={item.id}
                  href={`/items/${item.id}`}
                  className="flex items-center justify-between rounded-2xl border border-amber-200/80 bg-white p-3.5 shadow-sm hover:border-pine/40"
                >
                  <div className="min-w-0 flex-1 pr-2">
                    <p className="truncate text-sm font-bold">{item.title}</p>
                    <p className="mt-0.5 text-xs text-ink/60">
                      ¥{item.price.toLocaleString()} ・ {item.pickup_location}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-bold text-amber-800">
                    {item.roleLabel}
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <p className="rounded-2xl bg-white/70 p-6 text-center text-xs text-ink/50">
              現在やり取り中の取引はありません
            </p>
          ))}

        {activeTab === "selling" &&
          (availableSellingList.length > 0 ? (
            <div className="space-y-2">
              {availableSellingList.map((item) => (
                <Link
                  key={item.id}
                  href={`/items/${item.id}`}
                  className="flex items-center justify-between rounded-2xl border border-black/5 bg-white p-3.5 shadow-sm hover:border-pine/40"
                >
                  <div className="min-w-0 flex-1 pr-2">
                    <p className="truncate text-sm font-bold">{item.title}</p>
                    <p className="mt-0.5 text-xs text-ink/60">
                      ¥{item.price.toLocaleString()} ・ {item.pickup_location}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-pine">
                    出品中
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <p className="rounded-2xl bg-white/70 p-6 text-center text-xs text-ink/50">
              出品中の商品はありません
            </p>
          ))}

        {activeTab === "completed" &&
          (completedList.length > 0 ? (
            <div className="space-y-2">
              {completedList.map((item) => (
                <Link
                  key={item.id}
                  href={`/items/${item.id}`}
                  className="flex items-center justify-between rounded-2xl border border-black/5 bg-white p-3.5 shadow-sm hover:border-pine/40"
                >
                  <div className="min-w-0 flex-1 pr-2">
                    <p className="truncate text-sm font-bold">{item.title}</p>
                    <p className="mt-0.5 text-xs text-ink/60">
                      ¥{item.price.toLocaleString()} ・ {item.pickup_location}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-black/10 px-2.5 py-1 text-[11px] font-bold text-ink/70">
                    {item.roleLabel}
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <p className="rounded-2xl bg-white/70 p-6 text-center text-xs text-ink/50">
              完了・購入した商品はまだありません
            </p>
          ))}
      </section>

      {/* 利用規約・学内手渡しガイドへのリンク */}
      <section className="pt-2">
        <Link
          href="/terms"
          className="flex items-center justify-between rounded-2xl border border-black/5 bg-white p-4 text-sm font-semibold text-ink/80 shadow-sm hover:border-pine/40"
        >
          <div className="flex items-center gap-2.5">
            <FileText className="h-4 w-4 text-pine" />
            <span>利用規約・学内手渡しガイド</span>
          </div>
          <ChevronRight className="h-4 w-4 text-ink/40" />
        </Link>
      </section>
    </div>
  );
}
