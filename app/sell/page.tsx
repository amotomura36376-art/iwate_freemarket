import Link from "next/link";
import { Suspense } from "react";
import { SellForm } from "@/components/sell-form";
import { createClient } from "@/lib/supabase/server";

export const metadata = {
  title: "出品する",
};

async function SellGate() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return (
      <div className="rounded-3xl bg-white p-6 text-center ring-1 ring-black/5">
        <p className="font-semibold">出品にはログインが必要です</p>
        <p className="mt-1 text-sm text-ink/60">岩手大学のメールアドレスで登録してください。</p>
        <Link
          href="/login?next=/sell"
          className="mt-4 inline-flex h-11 items-center rounded-full bg-pine px-5 text-sm font-semibold text-white"
        >
          ログインへ
        </Link>
      </div>
    );
  }

  return <SellForm />;
}

export default function SellPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold tracking-tight">出品する</h1>
        <p className="mt-1 text-sm leading-6 text-ink/65">
          写真と受け渡し場所を入れて公開します。価格0円は無料譲渡です。
        </p>
      </div>
      <Suspense fallback={<div className="h-96 animate-pulse rounded-3xl bg-white" />}>
        <SellGate />
      </Suspense>
    </div>
  );
}
