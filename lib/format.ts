import { ITEM_STATUS } from "@/lib/constants";

export function firstParam(value: string | string[] | undefined) {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

export function isUniversityEmail(email: string) {
  const normalized = email.trim().toLowerCase();
  return (
    normalized.endsWith("@iwate-u.ac.jp") ||
    normalized === "a.motomura36376@gmail.com"
  );
}


export function formatPrice(price: number) {
  if (price === 0) return "無料";
  return new Intl.NumberFormat("ja-JP", {
    style: "currency",
    currency: "JPY",
    maximumFractionDigits: 0,
  }).format(price);
}

export function formatDateTime(iso: string) {
  return new Intl.DateTimeFormat("ja-JP", {
    timeZone: "Asia/Tokyo",
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}

export function statusLabel(status: string) {
  if (status === ITEM_STATUS.trading) return "取引中";
  if (status === ITEM_STATUS.sold) return "SOLD";
  return null;
}

export function safeNextPath(value: FormDataEntryValue | null) {
  if (typeof value !== "string") return "/";
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\")) {
    return "/";
  }
  return value;
}

export function authErrorMessage(message: string) {
  const lower = message.toLowerCase();
  if (lower.includes("invalid login credentials")) {
    return "メールアドレスまたはパスワードが正しくありません。";
  }
  if (lower.includes("already registered") || lower.includes("already been registered")) {
    return "このメールアドレスはすでに登録されています。";
  }
  if (lower.includes("email not confirmed")) {
    return "メールの確認がまだです。届いたリンクを開いてからログインしてください。";
  }
  if (lower.includes("password")) {
    return "パスワードは6文字以上にしてください。";
  }
  return message;
}

export function isSupabaseImage(url: string) {
  try {
    return new URL(url).hostname === "bqnclbcogdpbzuvdfevn.supabase.co";
  } catch {
    return false;
  }
}
