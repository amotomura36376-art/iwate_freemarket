import { Suspense } from "react";
import { AuthForms } from "@/components/auth-forms";
import { firstParam, safeNextPath } from "@/lib/format";
import type { SearchParams } from "@/lib/types";

export const metadata = {
  title: "ログイン",
};

async function LoginPanel({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await searchParams;
  const nextPath = safeNextPath(firstParam(params.next));
  const mode = firstParam(params.mode) === "signup" ? "signup" : "login";
  return <AuthForms nextPath={nextPath} initialMode={mode} />;
}

export default function LoginPage({ searchParams }: PageProps<"/">) {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold tracking-tight">学生アカウント</h1>
        <p className="mt-1 text-sm leading-6 text-ink/65">
          @iwate-u.ac.jp のメールアドレスだけで登録・ログインできます。
        </p>
      </div>
      <Suspense fallback={<div className="h-80 animate-pulse rounded-3xl bg-white" />}>
        <LoginPanel searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
