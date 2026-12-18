export const UNIVERSITY_EMAIL_DOMAIN = "@iwate-u.ac.jp";

export const FACULTIES = [
  "理工学部",
  "人文社会科学部",
  "教育学部",
  "農学部",
  "大学院",
] as const;

export const CATEGORIES = [
  "すべて",
  "教科書・参考書",
  "家電・家具",
  "自転車・生活用品",
  "その他",
] as const;

export const ITEM_CATEGORIES = CATEGORIES.filter(
  (category) => category !== "すべて",
);

export const PICKUP_LOCATIONS = [
  "中央食堂前",
  "生協購買前",
  "図書館エントランス",
  "工学部棟前",
  "人文社会科学部棟前",
  "農学部棟前",
  "教育学部棟前",
  "正門前",
] as const;

export const ITEM_STATUS = {
  available: "available",
  trading: "trading",
  sold: "sold",
} as const;

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

export const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
] as const;
