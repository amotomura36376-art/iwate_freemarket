"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { FACULTIES } from "@/lib/constants";
import { authErrorMessage, isUniversityEmail, safeNextPath } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";
import type { ActionState } from "@/lib/types";

async function saveProfile(input: {
  id: string;
  email: string;
  nickname: string;
  faculty: string;
}) {
  const supabase = await createClient();
  const { data: existing } = await supabase
    .from("profiles")
    .select("id")
    .eq("id", input.id)
    .maybeSingle();

  if (existing) return { error: null as string | null };

  const { error } = await supabase.from("profiles").insert({
    id: input.id,
    email: input.email,
    nickname: input.nickname,
    faculty: input.faculty,
  });

  return { error: error?.message ?? null };
}

export async function signUp(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const nickname = String(formData.get("nickname") ?? "").trim();
  const faculty = String(formData.get("faculty") ?? "");
  const nextPath = safeNextPath(formData.get("next"));

  if (!isUniversityEmail(email)) {
    return {
      error: "岩手大学のメールアドレス（@iwate-u.ac.jp）のみ登録できます。",
    };
  }
  if (password.length < 6) {
    return { error: "パスワードは6文字以上にしてください。" };
  }
  if (nickname.length < 1 || nickname.length > 30) {
    return { error: "ニックネームは1〜30文字で入力してください。" };
  }
  if (!FACULTIES.includes(faculty as (typeof FACULTIES)[number])) {
    return { error: "学部を選択してください。" };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { nickname, faculty },
    },
  });

  if (error) return { error: authErrorMessage(error.message) };
  if (!data.user) return { error: "登録に失敗しました。もう一度お試しください。" };

  const profile = await saveProfile({
    id: data.user.id,
    email,
    nickname,
    faculty,
  });

  if (!data.session) {
    if (profile.error) {
      return {
        message:
          "確認メールを送りました。リンクを開いてログインすると、プロフィールが保存されます。",
      };
    }
    return {
      message:
        "確認メールを送りました。メール内のリンクを開いてからログインしてください。",
    };
  }

  if (profile.error) {
    return { error: `プロフィールの保存に失敗しました。${profile.error}` };
  }

  revalidatePath("/", "layout");
  redirect(nextPath);
}

export async function signIn(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const nextPath = safeNextPath(formData.get("next"));

  if (!isUniversityEmail(email)) {
    return {
      error: "岩手大学のメールアドレス（@iwate-u.ac.jp）のみログインできます。",
    };
  }
  if (!password) return { error: "パスワードを入力してください。" };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) return { error: authErrorMessage(error.message) };
  if (!data.user) return { error: "ログインに失敗しました。" };

  const metadata = data.user.user_metadata ?? {};
  const nickname =
    typeof metadata.nickname === "string" && metadata.nickname.trim()
      ? metadata.nickname.trim()
      : "学生";
  const facultyValue = typeof metadata.faculty === "string" ? metadata.faculty : "";
  const faculty = FACULTIES.includes(facultyValue as (typeof FACULTIES)[number])
    ? facultyValue
    : "理工学部";

  const profile = await saveProfile({
    id: data.user.id,
    email: data.user.email ?? email,
    nickname,
    faculty,
  });

  if (profile.error) {
    return { error: `プロフィールの保存に失敗しました。${profile.error}` };
  }

  revalidatePath("/", "layout");
  redirect(nextPath);
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/login");
}
