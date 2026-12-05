"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useState } from "react";
import { useStore } from "@/components/StoreProvider";

export default function LoginPage() {
  const router = useRouter();
  const { loginWithEmail, loginDemoCustomer } = useStore();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loginWithEmail(email || "ananya@meyorabags.com");
    router.push("/account");
  };

  return (
    <div className="max-w-md mx-auto px-4 py-14 sm:py-20">
      <div className="border border-line bg-elevated p-7 sm:p-9 rounded-[2px] space-y-6">
        <div className="text-center">
          <p className="eyebrow">Customer Portal</p>
          <h1 className="h-display mt-2 text-3xl text-ink">
            Sign in to <em>Meyora</em>
          </h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block text-xs">
            <span className="font-semibold uppercase tracking-wider text-ink-soft block mb-1.5">
              Email Address
            </span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full h-11 px-3.5 bg-ivory border border-line rounded-[2px] text-sm"
            />
          </label>
          <label className="block text-xs">
            <span className="font-semibold uppercase tracking-wider text-ink-soft block mb-1.5">
              Password
            </span>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full h-11 px-3.5 bg-ivory border border-line rounded-[2px] text-sm"
            />
          </label>

          <button
            type="submit"
            className="w-full py-3.5 bg-olive text-ivory text-xs font-semibold uppercase tracking-[0.18em] rounded-[2px] hover:bg-olive-hover"
          >
            Sign In
          </button>
        </form>

        <div className="pt-4 border-t border-line space-y-3 text-center">
          <button
            type="button"
            onClick={() => {
              loginDemoCustomer();
              router.push("/account");
            }}
            className="w-full py-3 border border-olive text-olive text-xs font-semibold uppercase tracking-[0.16em] rounded-[2px] hover:bg-sage-tint"
          >
            Quick Demo Sign In (Ananya Verma)
          </button>

          <div className="flex items-center justify-between text-xs text-ink-soft pt-1">
            <Link href="/forgot-password" className="hover:text-ink underline">
              Forgot password?
            </Link>
            <Link href="/signup" className="hover:text-ink underline">
              Create account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
