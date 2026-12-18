"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  ALLOWED_IMAGE_TYPES,
  ITEM_CATEGORIES,
  ITEM_STATUS,
  MAX_IMAGE_BYTES,
  PICKUP_LOCATIONS,
} from "@/lib/constants";
import { createClient } from "@/lib/supabase/server";
import type { ActionState } from "@/lib/types";

async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return { supabase, user };
}

export async function createItem(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { supabase, user } = await requireUser();
  if (!user) return { error: "出品するにはログインしてください。" };

  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const category = String(formData.get("category") ?? "");
  const pickupLocation = String(formData.get("pickup_location") ?? "");
  const priceRaw = String(formData.get("price") ?? "").trim();
  const image = formData.get("image");

  if (title.length < 1 || title.length > 80) {
    return { error: "商品名は1〜80文字で入力してください。" };
  }
  if (!/^\d+$/.test(priceRaw)) {
    return { error: "価格は0円以上の整数で入力してください。0円は無料譲渡です。" };
  }
  const price = Number(priceRaw);
  if (!Number.isSafeInteger(price) || price < 0 || price > 10_000_000) {
    return { error: "価格は0円から1000万円のあいだで入力してください。" };
  }
  if (!ITEM_CATEGORIES.includes(category as (typeof ITEM_CATEGORIES)[number])) {
    return { error: "カテゴリを選択してください。" };
  }
  if (!PICKUP_LOCATIONS.includes(pickupLocation as (typeof PICKUP_LOCATIONS)[number])) {
    return { error: "受け渡し場所を選択してください。" };
  }
  if (description.length > 2000) {
    return { error: "商品説明は2000文字以内にしてください。" };
  }
  if (!(image instanceof File) || image.size === 0) {
    return { error: "商品画像を選んでください。" };
  }
  if (!ALLOWED_IMAGE_TYPES.includes(image.type as (typeof ALLOWED_IMAGE_TYPES)[number])) {
    return { error: "画像は JPEG / PNG / WEBP / GIF のいずれかを選んでください。" };
  }
  if (image.size > MAX_IMAGE_BYTES) {
    return { error: "画像は5MB以下にしてください。" };
  }

  const extension = image.type.split("/")[1] === "jpeg" ? "jpg" : image.type.split("/")[1];
  const path = `${user.id}/${crypto.randomUUID()}.${extension}`;
  const bytes = new Uint8Array(await image.arrayBuffer());
  const { error: uploadError } = await supabase.storage
    .from("item-images")
    .upload(path, bytes, { contentType: image.type, upsert: false });

  if (uploadError) {
    return { error: `画像のアップロードに失敗しました。${uploadError.message}` };
  }

  const { data: publicUrl } = supabase.storage.from("item-images").getPublicUrl(path);
  const { data: item, error } = await supabase
    .from("items")
    .insert({
      seller_id: user.id,
      title,
      description,
      price,
      category,
      pickup_location: pickupLocation,
      image_url: publicUrl.publicUrl,
      status: ITEM_STATUS.available,
    })
    .select("id")
    .single();

  if (error || !item) {
    return { error: `出品に失敗しました。${error?.message ?? ""}`.trim() };
  }

  revalidatePath("/");
  redirect(`/items/${item.id}`);
}

export async function startTrade(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const itemId = String(formData.get("itemId") ?? "");
  const { supabase, user } = await requireUser();
  if (!user) return { error: "購入希望を出すにはログインしてください。" };

  const { data: item, error: readError } = await supabase
    .from("items")
    .select("id, title, seller_id, buyer_id, status")
    .eq("id", itemId)
    .maybeSingle();

  if (readError || !item) return { error: "商品が見つかりません。" };
  if (item.seller_id === user.id) return { error: "自分の出品には購入希望を出せません。" };
  if (item.buyer_id || item.status === ITEM_STATUS.trading || item.status === ITEM_STATUS.sold) {
    return { error: "この商品はすでに取引中か、受け渡し済みです。" };
  }

  const { data: updated, error } = await supabase
    .from("items")
    .update({ buyer_id: user.id, status: ITEM_STATUS.trading })
    .eq("id", itemId)
    .eq("status", item.status)
    .is("buyer_id", null)
    .select("id");

  if (error) return { error: `取引を開始できませんでした。${error.message}` };
  if (!updated?.length) return { error: "ほかの人が先に取引を開始しました。" };

  // 出品者へ購入希望通知を送信（失敗時は画面にエラーを表示）
  const { error: notifError } = await supabase.from("notifications").insert({
    user_id: item.seller_id,
    item_id: itemId,
    content: `「${item.title}」に購入希望が入りました！チャットで受け渡し日時を相談しましょう。`,
  });

  if (notifError) {
    console.error("購入希望通知エラー:", notifError);
    return { error: `取引は開始しましたが通知の作成に失敗しました: ${notifError.message}` };
  }

  revalidatePath("/");
  revalidatePath(`/items/${itemId}`);
  return { message: "取引を開始しました。受け渡しの詳細をチャットで相談してください。" };
}

export async function completeTrade(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const itemId = String(formData.get("itemId") ?? "");
  const { supabase, user } = await requireUser();
  if (!user) return { error: "ログインしてください。" };

  const { data: updated, error } = await supabase
    .from("items")
    .update({ status: ITEM_STATUS.sold })
    .eq("id", itemId)
    .eq("seller_id", user.id)
    .eq("status", ITEM_STATUS.trading)
    .select("id, title, buyer_id");

  if (error) return { error: `取引完了にできませんでした。${error.message}` };
  if (!updated?.length) return { error: "出品者だけが、取引中の商品を完了できます。" };

  const completedItem = updated[0];
  if (completedItem.buyer_id) {
    await supabase.from("notifications").insert({
      user_id: completedItem.buyer_id,
      item_id: itemId,
      content: `「${completedItem.title}」の受け渡しが完了（SOLD）になりました！`,
    });
  }

  revalidatePath("/");
  revalidatePath(`/items/${itemId}`);
  return { message: "受け渡し完了にしました。" };
}

export async function sendMessage(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const itemId = String(formData.get("itemId") ?? "");
  const content = String(formData.get("content") ?? "").trim();
  const { supabase, user } = await requireUser();
  if (!user) return { error: "ログインしてください。" };
  if (!content || content.length > 500) {
    return { error: "メッセージは1〜500文字で入力してください。" };
  }

  const { data: item } = await supabase
    .from("items")
    .select("title, seller_id, buyer_id, status")
    .eq("id", itemId)
    .maybeSingle();

  if (!item) return { error: "商品が見つかりません。" };
  const isParty = user.id === item.seller_id || user.id === item.buyer_id;
  if (!isParty || (item.status !== ITEM_STATUS.trading && item.status !== ITEM_STATUS.sold)) {
    return { error: "このチャットは取引中の出品者と購入者だけが使えます。" };
  }
  if (item.status === ITEM_STATUS.sold) {
    return { error: "受け渡し完了後はメッセージを送れません。" };
  }

  const { error } = await supabase.from("messages").insert({
    item_id: itemId,
    sender_id: user.id,
    content,
  });

  if (error) return { error: `送信に失敗しました。${error.message}` };

  // 相手へチャット通知を送信（失敗時は画面にエラーを表示）
  const recipientId = user.id === item.seller_id ? item.buyer_id : item.seller_id;
  if (recipientId) {
    const preview = content.length > 30 ? `${content.slice(0, 30)}...` : content;
    const { error: notifError } = await supabase.from("notifications").insert({
      user_id: recipientId,
      item_id: itemId,
      content: `「${item.title}」に新着メッセージ: ${preview}`,
    });

    if (notifError) {
      console.error("チャット通知エラー:", notifError);
      return { error: `メッセージは送信しましたが通知の作成に失敗しました: ${notifError.message}` };
    }
  }

  revalidatePath(`/items/${itemId}`);
  return null;
}
