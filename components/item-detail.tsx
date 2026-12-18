import Link from "next/link";
import { ChevronLeft, MapPin } from "lucide-react";
import { ItemImage } from "@/components/item-image";
import { ModerationPanel } from "@/components/moderation-panel";
import { TradePanel } from "@/components/trade-panel";
import { ITEM_STATUS } from "@/lib/constants";
import { formatDateTime, formatPrice, statusLabel } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";
import type { Item, Message, Profile } from "@/lib/types";

export async function ItemDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data, error } = await supabase
    .from("items")
    .select(
      "id, seller_id, buyer_id, title, description, price, category, pickup_location, image_url, status, created_at",
    )
    .eq("id", id)
    .maybeSingle();

  if (error) {
    return <p className="rounded-2xl bg-white p-4 text-sm text-trade">商品を読み込めませんでした。{error.message}</p>;
  }
  if (!data) {
    return (
      <div className="rounded-3xl bg-white p-6 text-center ring-1 ring-black/5">
        <p className="font-semibold">商品が見つかりません</p>
        <Link href="/" className="mt-3 inline-block text-sm font-semibold text-pine">
          一覧へ戻る
        </Link>
      </div>
    );
  }

  // ログイン中ユーザーがアドミンかどうか判定
  let isAdmin = false;
  if (user) {
    const { data: currentProfile } = await supabase
      .from("profiles")
      .select("is_admin")
      .eq("id", user.id)
      .maybeSingle();
    isAdmin = Boolean(currentProfile?.is_admin);
  }

  const item = data as Item;
  const { data: seller } = await supabase
    .from("profiles")
    .select("id, nickname, faculty")
    .eq("id", item.seller_id)
    .maybeSingle();

  const role =
    !user ? "guest" : user.id === item.seller_id ? "seller" : user.id === item.buyer_id ? "buyer" : "other";
  const inTrade = item.status === ITEM_STATUS.trading || item.status === ITEM_STATUS.sold;
  const canReadChat = (inTrade && (role === "seller" || role === "buyer")) || isAdmin;

  let messages: Message[] = [];
  let nicknames: Record<string, string> = {};
  if (canReadChat) {
    const { data: rows } = await supabase
      .from("messages")
      .select("id, item_id, sender_id, content, created_at")
      .eq("item_id", item.id)
      .order("created_at", { ascending: true });
    messages = (rows ?? []) as Message[];
    const ids = [...new Set(messages.map((message) => message.sender_id))];
    if (ids.length > 0) {
      const { data: profiles } = await supabase.from("profiles").select("id, nickname").in("id", ids);
      nicknames = Object.fromEntries(
        ((profiles ?? []) as Pick<Profile, "id" | "nickname">[]).map((profile) => [
          profile.id,
          profile.nickname,
        ]),
      );
    }
  }

  const label = statusLabel(item.status);
  const sellerName = (seller as Pick<Profile, "nickname" | "faculty"> | null)?.nickname ?? "学生";
  const sellerFaculty = (seller as Pick<Profile, "nickname" | "faculty"> | null)?.faculty;

  return (
    <article className="space-y-4">
      <Link href="/" className="inline-flex items-center gap-1 text-sm font-medium text-ink/60">
        <ChevronLeft aria-hidden className="h-4 w-4" />
        一覧
      </Link>
      <div className="relative aspect-square overflow-hidden rounded-3xl bg-sand">
        <ItemImage src={item.image_url} alt={item.title} sizes="100vw" priority />
      </div>
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-white px-2.5 py-1 text-xs font-semibold ring-1 ring-black/10">
            {item.category}
          </span>
          {label ? (
            <span
              className={`rounded-full px-2.5 py-1 text-xs font-bold text-white ${
                item.status === "sold" ? "bg-sold" : "bg-trade"
              }`}
            >
              {label}
            </span>
          ) : null}
        </div>
        <h1 className="text-2xl font-bold tracking-tight">{item.title}</h1>
        <p className="text-2xl font-bold text-pine">{formatPrice(item.price)}</p>
        <p className="inline-flex items-center gap-1 rounded-full bg-moss px-3 py-1 text-sm font-medium text-pine-dark">
          <MapPin aria-hidden className="h-4 w-4" />
          {item.pickup_location}
        </p>
      </div>
      <section className="rounded-3xl bg-white p-4 ring-1 ring-black/5">
        <h2 className="text-sm font-bold">商品説明</h2>
        <p className="mt-2 text-sm leading-6 whitespace-pre-wrap">
          {item.description?.trim() ? item.description : "説明はありません。"}
        </p>
        <p className="mt-3 text-xs text-ink/50">
          出品者 {sellerName}
          {sellerFaculty ? ` ・ ${sellerFaculty}` : ""} ・ {formatDateTime(item.created_at)}
        </p>
      </section>
      <TradePanel
        itemId={item.id}
        role={role}
        status={item.status}
        messages={messages}
        nicknames={nicknames}
        currentUserId={user?.id ?? null}
      />
      <ModerationPanel
        itemId={item.id}
        isAdmin={isAdmin}
        isLoggedIn={Boolean(user)}
        isSeller={role === "seller"}
        messages={messages}
        nicknames={nicknames}
      />
    </article>
  );
}

export function ItemDetailFallback() {
  return (
    <div className="space-y-4">
      <div className="aspect-square animate-pulse rounded-3xl bg-white" />
      <div className="h-8 w-2/3 animate-pulse rounded-full bg-white" />
      <div className="h-24 animate-pulse rounded-3xl bg-white" />
    </div>
  );
}
