import Link from "next/link";
import { ArrowLeft, ShieldCheck, AlertTriangle, Handshake, Megaphone } from "lucide-react";

export default function TermsPage() {
  return (
    <main className="mx-auto max-w-lg px-4 pb-24 pt-6">
      <div className="mb-5 flex items-center gap-3">
        <Link
          href="/mypage"
          className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-ink ring-1 ring-black/10 hover:bg-sand"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <h1 className="text-lg font-bold text-ink">利用規約・学内手渡しガイド</h1>
      </div>

      <div className="space-y-4 text-sm leading-relaxed text-ink/85">
        {/* 1. サービス概要 */}
        <section className="rounded-3xl bg-white p-5 ring-1 ring-black/5">
          <div className="mb-2 flex items-center gap-2 font-bold text-pine-dark">
            <ShieldCheck className="h-5 w-5 text-pine" />
            <h2>1. 本サービスについて</h2>
          </div>
          <p className="text-xs leading-6 text-ink/75">
            「iwate_freemarket」は、岩手大学の学生（@iwate-u.ac.jp）同士が教科書・家電・生活雑貨などを学内で直接受け渡しできる学生限定フリマプラットフォームです。
          </p>
        </section>

        {/* 2. 安全な受け渡しルール */}
        <section className="rounded-3xl bg-white p-5 ring-1 ring-black/5">
          <div className="mb-2 flex items-center gap-2 font-bold text-pine-dark">
            <Handshake className="h-5 w-5 text-pine" />
            <h2>2. 安全な学内手渡しのルール</h2>
          </div>
          <ul className="list-disc space-y-1.5 pl-4 text-xs leading-6 text-ink/75">
            <li>受け渡しは必ず<strong>日中の明るい時間帯</strong>に、人通りの多い学内指定場所（中央食堂前、図書館前、各学部棟ロビーなど）で行ってください。</li>
            <li>代金は<strong>現物確認と引き換えにその場で</strong>受け渡しを行ってください（先払いや振込はトラブル防止のため非推奨です）。</li>
            <li>取引チャットでの約束無断キャンセル（ドタキャン）は禁止です。都合が悪くなった場合は早めに連絡してください。</li>
          </ul>
        </section>

        {/* 3. 禁止出品物 */}
        <section className="rounded-3xl bg-white p-5 ring-1 ring-black/5">
          <div className="mb-2 flex items-center gap-2 font-bold text-red-700">
            <AlertTriangle className="h-5 w-5 text-red-600" />
            <h2>3. 禁止されている出品物・行為</h2>
          </div>
          <ul className="list-disc space-y-1.5 pl-4 text-xs leading-6 text-ink/75">
            <li>法令に違反するもの、危険物、刃物、薬品、アルコール類・たばこ</li>
            <li>手作り食品、開封済みの飲食物、消費期限切れの食品</li>
            <li>転売目的のチケット類、大学の試験問題・レポート等の不正行為につながるもの</li>
            <li>運営の許可なく行う外部勧誘、マルチ商法、スパム行為</li>
          </ul>
          <p className="mt-2 text-[11px] text-ink/55">
            ※違反が確認された場合、運営権限により出品の削除やアカウント利用停止を行う場合があります。
          </p>
        </section>

        {/* 4. 広告掲載および外部リンクについて */}
        <section className="rounded-3xl bg-white p-5 ring-1 ring-black/5">
          <div className="mb-2 flex items-center gap-2 font-bold text-pine-dark">
            <Megaphone className="h-5 w-5 text-pine" />
            <h2>4. 広告掲載および外部サービス案内について</h2>
          </div>
          <ul className="list-disc space-y-1.5 pl-4 text-xs leading-6 text-ink/75">
            <li>本サービスは運営維持および学生への有益な情報提供のため、画面内に地域店舗・企業・学生向けサービスの広告枠やPR記事（アフィリエイトプログラムを含む）を掲載することがあります。</li>
            <li>掲載広告およびリンク先の外部サービスに関する契約・利用は、ユーザー自身の責任において行うものとし、外部サイトでのトラブルについて運営者は責任を負いません。</li>
            <li>広告出稿・協賛をご希望の企業・店舗様は、運営窓口までお問い合わせください。</li>
          </ul>
        </section>

        {/* 5. 免責事項 */}
        <section className="rounded-3xl bg-white p-5 ring-1 ring-black/5">
          <h2 className="mb-2 font-bold text-ink">5. 免責事項</h2>
          <p className="text-xs leading-6 text-ink/75">
            本サービスは学生間の取引の場を提供するものであり、売買契約は出品者と購入者の間で直接成立します。商品の品質・瑕疵・金銭の授受・受け渡し時のトラブル等について、運営者は一切の責任を負いません。当事者間で誠実に解決するものとします。
          </p>
        </section>
      </div>
    </main>
  );
}
