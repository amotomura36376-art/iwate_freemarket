"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2, Flag, ShieldAlert } from "lucide-react";
import { createBrowserClient } from "@supabase/ssr";

type AdminMessage = {
  id: string;
  sender_id: string;
  content: string;
  created_at: string;
};

type Props = {
  itemId: string;
  isAdmin: boolean;
  isLoggedIn: boolean;
  isSeller: boolean;
  messages: AdminMessage[];
  nicknames: Record<string, string>;
};

export function ModerationPanel({
  itemId,
  isAdmin,
  isLoggedIn,
  isSeller,
  messages,
  nicknames,
}: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reason, setReason] = useState("学内手渡しに不適切な出品物（危険物・規約違反など）");
  const [reportDone, setReportDone] = useState(false);

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );

  // 運営（アドミン）による商品強制削除
  async function handleAdminDeleteItem() {
    if (!confirm("【運営権限】この出品を完全に削除しますか？この操作は取り消せません。")) {
      return;
    }
    setLoading(true);
    const { error } = await supabase.from("items").delete().eq("id", itemId);
    setLoading(false);

    if (error) {
      alert(`削除に失敗しました: ${error.message}`);
      return;
    }
    alert("出品を削除しました。");
    router.push("/");
    router.refresh();
  }

  // 出品者本人による出品取り下げ（削除）
  async function handleSellerDeleteItem() {
    if (!confirm("この出品を取り下げて削除しますか？\n（取引チャットを含め完全に削除され、元に戻せません）")) {
      return;
    }
    setLoading(true);
    const { error } = await supabase.from("items").delete().eq("id", itemId);
    setLoading(false);

    if (error) {
      alert(`削除に失敗しました: ${error.message}`);
      return;
    }
    alert("出品を取り下げました。");
    router.push("/");
    router.refresh();
  }

  // 運営（アドミン）による不適切コメント（チャット）削除
  async function handleDeleteMessage(messageId: string) {
    if (!confirm("【運営権限】このチャットメッセージを削除しますか？")) {
      return;
    }
    setLoading(true);
    const { error } = await supabase.from("messages").delete().eq("id", messageId);
    setLoading(false);

    if (error) {
      alert(`メッセージの削除に失敗しました: ${error.message}`);
      return;
    }
    router.refresh();
  }

  // 一般学生による不適切出品の通報
  async function handleReportSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      alert("通報するにはログインが必要です。");
      setLoading(false);
      return;
    }

    const { error } = await supabase.from("reports").insert({
      item_id: itemId,
      reporter_id: user.id,
      reason,
    });
    setLoading(false);

    if (error) {
      alert(`通報の送信に失敗しました: ${error.message}`);
      return;
    }
    setReportDone(true);
    setReportOpen(false);
  }

  return (
    <div className="space-y-4">
      {/* 出品者本人専用の取り下げ（削除）パネル */}
      {isSeller && (
        <section className="rounded-3xl bg-white p-4 ring-1 ring-black/10">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold text-ink">出品者メニュー</p>
              <p className="mt-0.5 text-[11px] text-ink/60">
                出品を取りやめる場合は削除できます
              </p>
            </div>
            <button
              type="button"
              onClick={handleSellerDeleteItem}
              disabled={loading}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-bold text-red-600 transition hover:bg-red-100 disabled:opacity-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>出品を取り下げる</span>
            </button>
          </div>
        </section>
      )}

      {/* 運営アドミン専用パネル */}
      {isAdmin && (
        <section className="space-y-3 rounded-3xl border-2 border-red-200 bg-red-50/80 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs font-bold text-red-700">
              <ShieldAlert className="h-4 w-4" />
              <span>運営アドミン管理メニュー</span>
            </div>
            <button
              type="button"
              onClick={handleAdminDeleteItem}
              disabled={loading}
              className="inline-flex items-center gap-1 rounded-full bg-red-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-red-700 disabled:opacity-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>この出品を削除</span>
            </button>
          </div>

          {messages.length > 0 && (
            <div className="space-y-2 border-t border-red-200/70 pt-3">
              <p className="text-[11px] font-bold text-red-800">
                取引チャット監視・コメント削除（{messages.length}件）
              </p>
              <div className="max-h-48 space-y-1.5 overflow-y-auto">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className="flex items-start justify-between gap-2 rounded-xl bg-white p-2.5 text-xs ring-1 ring-red-100"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-ink/70">
                        {nicknames[msg.sender_id] ?? "学生"}
                      </p>
                      <p className="mt-0.5 break-words text-ink">{msg.content}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteMessage(msg.id)}
                      disabled={loading}
                      className="shrink-0 rounded-lg bg-red-100 px-2 py-1 text-[11px] font-bold text-red-700 hover:bg-red-200"
                    >
                      削除
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* 一般ユーザー向けの通報ボタン（自分の出品以外でログイン中のみ表示） */}
      {isLoggedIn && !isSeller && !isAdmin && (
        <section className="pt-2">
          {reportDone ? (
            <p className="rounded-2xl bg-white p-3 text-center text-xs font-medium text-ink/70 ring-1 ring-black/5">
              運営に通報を送信しました。ご協力ありがとうございます。
            </p>
          ) : !reportOpen ? (
            <button
              type="button"
              onClick={() => setReportOpen(true)}
              className="mx-auto flex items-center gap-1.5 text-xs font-medium text-ink/50 hover:text-red-600"
            >
              <Flag className="h-3.5 w-3.5" />
              <span>不適切な出品として運営に通報する</span>
            </button>
          ) : (
            <form
              onSubmit={handleReportSubmit}
              className="space-y-3 rounded-3xl bg-white p-4 ring-1 ring-black/10"
            >
              <p className="text-xs font-bold text-ink">通報の理由を選択してください</p>
              <select
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full rounded-xl border border-black/15 bg-paper px-3 py-2 text-xs"
              >
                <option value="学内手渡しに不適切な出品物（危険物・規約違反など）">
                  学内手渡しに不適切な出品物（危険物・規約違反など）
                </option>
                <option value="スパム・宣伝・外部サイトへの誘導">
                  スパム・宣伝・外部サイトへの誘導
                </option>
                <option value="誹謗中傷・いたずら出品">誹謗中傷・いたずら出品</option>
                <option value="その他">その他</option>
              </select>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setReportOpen(false)}
                  className="rounded-full px-3 py-1.5 text-xs font-semibold text-ink/60"
                >
                  キャンセル
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="rounded-full bg-red-600 px-4 py-1.5 text-xs font-bold text-white hover:bg-red-700"
                >
                  通報を送信
                </button>
              </div>
            </form>
          )}
        </section>
      )}
    </div>
  );
}
