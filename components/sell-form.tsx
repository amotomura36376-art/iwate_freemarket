"use client";

import { useActionState, useState } from "react";
import { createItem } from "@/app/actions/items";
import { ITEM_CATEGORIES, PICKUP_LOCATIONS } from "@/lib/constants";
import type { ActionState } from "@/lib/types";

const fieldClass =
  "w-full rounded-2xl bg-white px-4 text-base ring-1 ring-black/10 outline-none focus:ring-2 focus:ring-pine";

export function SellForm() {
  const [state, action, pending] = useActionState(createItem, null as ActionState);
  const [preview, setPreview] = useState<string | null>(null);

  return (
    <form action={action} className="space-y-4">
      <label className="block space-y-2 text-sm font-medium">
        商品画像
        <input
          name="image"
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          required
          className="block w-full text-sm file:mr-3 file:rounded-full file:border-0 file:bg-moss file:px-4 file:py-2 file:font-semibold file:text-pine-dark"
          onChange={(event) => {
            const file = event.target.files?.[0];
            setPreview(file ? URL.createObjectURL(file) : null);
          }}
        />
        {preview ? (
          // Local preview of a file the user just picked.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={preview} alt="選択した商品画像のプレビュー" className="aspect-square w-full rounded-3xl object-cover" />
        ) : (
          <div className="flex aspect-square items-center justify-center rounded-3xl bg-sand text-sm text-ink/45">
            写真を追加
          </div>
        )}
      </label>

      <label className="block space-y-1 text-sm font-medium">
        商品名
        <input name="title" required maxLength={80} placeholder="線形代数の教科書" className={`${fieldClass} h-12`} />
      </label>

      <label className="block space-y-1 text-sm font-medium">
        価格（円）
        <input
          name="price"
          type="number"
          inputMode="numeric"
          min={0}
          step={1}
          required
          placeholder="0なら無料譲渡"
          className={`${fieldClass} h-12`}
        />
      </label>

      <label className="block space-y-1 text-sm font-medium">
        カテゴリ
        <select name="category" required defaultValue={ITEM_CATEGORIES[0]} className={`${fieldClass} h-12`}>
          {ITEM_CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </label>

      <label className="block space-y-1 text-sm font-medium">
        受け渡し場所
        <select
          name="pickup_location"
          required
          defaultValue={PICKUP_LOCATIONS[0]}
          className={`${fieldClass} h-12`}
        >
          {PICKUP_LOCATIONS.map((location) => (
            <option key={location} value={location}>
              {location}
            </option>
          ))}
        </select>
      </label>

      <label className="block space-y-1 text-sm font-medium">
        商品説明
        <textarea
          name="description"
          rows={5}
          maxLength={2000}
          placeholder="状態、受け渡しできる時間帯など"
          className={`${fieldClass} py-3`}
        />
      </label>

      {state?.error ? (
        <p className="rounded-2xl bg-[#fff4e8] px-3 py-2 text-sm text-trade">{state.error}</p>
      ) : null}

      <button
        type="submit"
        disabled={pending}
        className="h-12 w-full rounded-full bg-pine text-base font-semibold text-white disabled:opacity-60"
      >
        {pending ? "出品しています..." : "出品する"}
      </button>
    </form>
  );
}
