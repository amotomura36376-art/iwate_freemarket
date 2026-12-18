import Link from "next/link";
import { MapPin } from "lucide-react";
import { ItemImage } from "@/components/item-image";
import { formatPrice, statusLabel } from "@/lib/format";
import type { Item } from "@/lib/types";

export function ItemCard({ item }: { item: Item }) {
  const label = statusLabel(item.status);

  return (
    <Link
      href={`/items/${item.id}`}
      className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-black/5"
    >
      <div className="relative aspect-square">
        <ItemImage src={item.image_url} alt={item.title} sizes="50vw" />
        {label ? (
          <span
            className={`absolute top-2 left-2 rounded-full px-2 py-0.5 text-[11px] font-bold tracking-wide text-white ${
              item.status === "sold" ? "bg-sold" : "bg-trade"
            }`}
          >
            {label}
          </span>
        ) : null}
      </div>
      <div className="space-y-1.5 p-3">
        <p className="line-clamp-2 min-h-10 text-sm leading-5 font-medium">{item.title}</p>
        <p className="text-base font-bold text-pine">{formatPrice(item.price)}</p>
        <p className="inline-flex max-w-full items-center gap-1 rounded-full bg-moss px-2 py-0.5 text-[11px] font-medium text-pine-dark">
          <MapPin aria-hidden className="h-3 w-3 shrink-0" />
          <span className="truncate">{item.pickup_location}</span>
        </p>
      </div>
    </Link>
  );
}
