import { Suspense } from "react";
import { HomeFeed, HomeFeedFallback } from "@/components/home-feed";

export default function Home({ searchParams }: PageProps<"/">) {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold tracking-tight">キャンパスで手渡し</h1>
        <p className="mt-1 text-sm leading-6 text-ink/65">
          岩手大生だけの出品一覧です。受け渡しは学内の指定場所で。
        </p>
      </div>
      <Suspense fallback={<HomeFeedFallback />}>
        <HomeFeed searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
