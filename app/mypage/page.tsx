import { redirect } from "next/navigation";
import { signOut } from "@/app/actions/auth";
import { createClient } from "@/lib/supabase/server";
import { MyPageClient } from "@/components/mypage-client";

export const metadata = {
  title: "マイページ",
};

export default async function MyPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/mypage");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  const { data: mySelling } = await supabase
    .from("items")
    .select("id, title, price, pickup_location, status")
    .eq("seller_id", user.id)
    .order("created_at", { ascending: false });

  const { data: myBuying } = await supabase
    .from("items")
    .select("id, title, price, pickup_location, status")
    .eq("buyer_id", user.id)
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6 pb-20">
      <section className="rounded-3xl border border-black/5 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-pine">
              {profile?.faculty ?? "岩手大学"}
              {profile?.is_admin && (
                <span className="ml-2 rounded-full bg-red-600 px-2 py-0.5 text-[10px] text-white">
                  運営アドミン
                </span>
              )}
            </p>
            <h1 className="mt-1 text-xl font-bold">{profile?.nickname ?? "学生"}</h1>
            <p className="mt-0.5 text-xs text-ink/60">{user.email}</p>
          </div>
          <form action={signOut}>
            <button
              type="submit"
              className="rounded-full border border-black/15 px-4 py-2 text-xs font-semibold text-ink/80 hover:bg-black/5"
            >
              ログアウト
            </button>
          </form>
        </div>
      </section>

      <MyPageClient
        userId={user.id}
        initialNickname={profile?.nickname ?? "学生"}
        sellingItems={mySelling ?? []}
        buyingItems={myBuying ?? []}
      />
    </div>
  );
}
