"use client";

import { useActionState, useState } from "react";
import { signIn, signUp } from "@/app/actions/auth";
import { FACULTIES } from "@/lib/constants";
import type { ActionState } from "@/lib/types";

const fieldClass =
  "h-12 w-full rounded-2xl bg-white px-4 text-base ring-1 ring-black/10 outline-none focus:ring-2 focus:ring-pine";

export function AuthForms({ nextPath, initialMode }: { nextPath: string; initialMode: "login" | "signup" }) {
  const [mode, setMode] = useState(initialMode);
  const [loginState, loginAction, loginPending] = useActionState(signIn, null as ActionState);
  const [signupState, signupAction, signupPending] = useActionState(signUp, null as ActionState);
  const state = mode === "login" ? loginState : signupState;
  const pending = mode === "login" ? loginPending : signupPending;

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 rounded-full bg-sand p-1 text-sm font-semibold">
        <button
          type="button"
          onClick={() => setMode("login")}
          className={`h-10 rounded-full ${mode === "login" ? "bg-white text-pine shadow-sm" : "text-ink/60"}`}
        >
          ログイン
        </button>
        <button
          type="button"
          onClick={() => setMode("signup")}
          className={`h-10 rounded-full ${mode === "signup" ? "bg-white text-pine shadow-sm" : "text-ink/60"}`}
        >
          新規登録
        </button>
      </div>

      <form action={mode === "login" ? loginAction : signupAction} className="space-y-3">
        <input type="hidden" name="next" value={nextPath} />
        <label className="block space-y-1 text-sm font-medium">
          大学メール
          <input
            name="email"
            type="email"
            autoComplete="email"
            required
            placeholder="s000000@iwate-u.ac.jp"
            className={fieldClass}
          />
        </label>
        <label className="block space-y-1 text-sm font-medium">
          パスワード
          <input
            name="password"
            type="password"
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            required
            minLength={6}
            className={fieldClass}
          />
        </label>
        {mode === "signup" ? (
          <>
            <label className="block space-y-1 text-sm font-medium">
              ニックネーム
              <input name="nickname" required maxLength={30} placeholder="たろう" className={fieldClass} />
            </label>
            <label className="block space-y-1 text-sm font-medium">
              学部
              <select name="faculty" required defaultValue="" className={fieldClass}>
                <option value="" disabled>
                  選択してください
                </option>
                {FACULTIES.map((faculty) => (
                  <option key={faculty} value={faculty}>
                    {faculty}
                  </option>
                ))}
              </select>
            </label>
          </>
        ) : null}
        {state?.error ? (
          <p className="rounded-2xl bg-[#fff4e8] px-3 py-2 text-sm text-trade">{state.error}</p>
        ) : null}
        {state?.message ? (
          <p className="rounded-2xl bg-moss px-3 py-2 text-sm text-pine-dark">{state.message}</p>
        ) : null}
        <button
          type="submit"
          disabled={pending}
          className="h-12 w-full rounded-full bg-pine text-base font-semibold text-white disabled:opacity-60"
        >
          {pending ? "送信中..." : mode === "login" ? "ログイン" : "登録する"}
        </button>
      </form>
      <p className="text-xs leading-5 text-ink/55">
        登録できるのは @iwate-u.ac.jp のメールアドレスだけです。キャンパス内での手渡しを前提にしています。
      </p>
    </div>
  );
}
