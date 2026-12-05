"use client";

import Link from "next/link";
import React, { useState } from "react";
import { useStore } from "@/components/StoreProvider";

export default function ForgotPasswordPage() {
  const { showToast } = useStore();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
    showToast("Password reset instructions sent");
  };

  return (
    <div className="max-w-md mx-auto px-4 py-14 sm:py-20">
      <div className="border border-line bg-elevated p-7 sm:p-9 rounded-[2px] space-y-5">
        <div className="text-center">
          <p className="eyebrow">Account Recovery</p>
          <h1 className="h-display mt-2 text-3xl text-ink">
            Reset <em>password</em>
          </h1>
        </div>

        {sent ? (
          <div className="text-center space-y-4">
            <p className="text-sm text-ink-soft">
              If an account matches <span className="font-semibold text-ink">{email}</span>,
              we have sent reset instructions to your inbox.
            </p>
            <Link
              href="/login"
              className="inline-flex px-6 py-3 bg-olive text-ivory text-xs font-semibold uppercase tracking-[0.18em] rounded-[2px]"
            >
              Back to Sign In
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <label className="block text-xs">
              <span className="font-semibold uppercase tracking-wider text-ink-soft block mb-1.5">
                Registered Email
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
            <button
              type="submit"
              className="w-full py-3.5 bg-olive text-ivory text-xs font-semibold uppercase tracking-[0.18em] rounded-[2px]"
            >
              Send Reset Link
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
