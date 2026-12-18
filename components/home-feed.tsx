import Link from "next/link";
import { Search } from "lucide-react";
import { ItemCard } from "@/components/item-card";
import { CATEGORIES } from "@/lib/constants";
import { firstParam } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";
import type { Item, SearchParams } from "@/lib/types";

export async function HomeFeed({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await searchParams;
  const q = firstParam(params.q).trim();
  const category = firstParam(params.category) || "すべて";
  const activeCategory = CATEGORIES.includes(category as (typeof CATEGORIES)[number])
    ? category
    : "すべて";

  const supabase = await createClient();
  let query = supabase
    .from("items")
    .select(
      "id, seller_id, buyer_id, title, description, price, category, pickup_location, image_url, status, created_at",
    )
    .order("created_at", { ascending: false });

  if (activeCategory !== "すべて") {
    query = query.eq("category", activeCategory);
  }
  if (q) {
    const safe = q.replace(/[%_,().]/g, " ").trim();
    if (safe) {
      query = query.or(`title.ilike.%${safe}%,description.ilike.%${safe}%`);
    }
  }

  const { data, error } = await query;
  const items = (data ?? []) as Item[];

  return (
    <div className="space-y-4">
      <form action="/" className="flex gap-2">
        <label className="relative min-w-0 flex-1">
          <span className="sr-only">キーワード</span>
          <Search
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink/40"
          />
          <input
            key={q}
            name="q"
            defaultValue={q}
            placeholder="教科書、自転車、家具..."
            className="h-11 w-full rounded-full bg-white pr-4 pl-10 text-sm ring-1 ring-black/10 outline-none placeholder:text-ink/35 focus:ring-2 focus:ring-pine"
          />
        </label>
        {activeCategory !== "すべて" ? (
          <input type="hidden" name="category" value={activeCategory} />
        ) : null}
        <button
          type="submit"
          className="h-11 shrink-0 rounded-full bg-pine px-4 text-sm font-semibold text-white"
        >
          検索
        </button>
      </form>

      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
        {CATEGORIES.map((name) => {
          const selected = name === activeCategory;
          const href =
            name === "すべて"
              ? q
                ? `/?q=${encodeURIComponent(q)}`
                : "/"
              : `/?category=${encodeURIComponent(name)}${q ? `&q=${encodeURIComponent(q)}` : ""}`;
          return (
            <Link
              key={name}
              href={href}
              className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold ${
                selected ? "bg-pine text-white" : "bg-white text-ink/70 ring-1 ring-black/10"
              }`}
            >
              {name}
            </Link>
          );
        })}
      </div>

      {error ? (
        <p className="rounded-2xl bg-white p-4 text-sm text-trade ring-1 ring-black/5">
          商品を読み込めませんでした。{error.message}
        </p>
      ) : items.length === 0 ? (
        <div className="rounded-3xl bg-white px-5 py-10 text-center ring-1 ring-black/5">
          <p className="font-semibold">該当する出品はまだありません</p>
          <p className="mt-1 text-sm text-ink/60">条件を変えるか、最初の出品者になってみてください。</p>
          <Link
            href="/sell"
            className="mt-4 inline-flex h-11 items-center rounded-full bg-pine px-5 text-sm font-semibold text-white"
          >
            出品する
          </Link>
        </div>
      ) : (
        <ul className="grid grid-cols-2 gap-3">
          {items.map((item) => (
            <li key={item.id}>
              <ItemCard item={item} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function HomeFeedFallback() {
  return (
    <div className="space-y-4">
      <div className="h-11 animate-pulse rounded-full bg-white" />
      <div className="flex gap-2">
        {CATEGORIES.map((name) => (
          <div key={name} className="h-8 w-24 animate-pulse rounded-full bg-white" />
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="aspect-[3/4] animate-pulse rounded-2xl bg-white" />
        ))}
      </div>
    </div>
  );
}
