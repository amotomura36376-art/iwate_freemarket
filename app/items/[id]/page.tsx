import { Suspense } from "react";
import { ItemDetail, ItemDetailFallback } from "@/components/item-detail";

export const metadata = {
  title: "商品詳細",
};

export default function ItemPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<ItemDetailFallback />}>
      <ItemDetail params={params} />
    </Suspense>
  );
}
