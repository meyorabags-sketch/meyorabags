"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useState } from "react";
import { useStore } from "@/components/StoreProvider";

export default function SignupPage() {
  const router = useRouter();
  const { signupCustomer } = useStore();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    signupCustomer({ name, email, phone });
    router.push("/account");
  };

  return (
    <div className="max-w-md mx-auto px-4 py-14 sm:py-20">
      <div className="border border-line bg-elevated p-7 sm:p-9 rounded-[2px] space-y-6">
        <div className="text-center">
          <p className="eyebrow">Create Account</p>
          <h1 className="h-display mt-2 text-3xl text-ink">
            Join <em>Meyora</em>
          </h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block text-xs">
            <span className="font-semibold uppercase tracking-wider text-ink-soft block mb-1.5">
              Full Name
            </span>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ananya Verma"
              className="w-full h-11 px-3.5 bg-ivory border border-line rounded-[2px] text-sm"
            />
          </label>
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
              Mobile / WhatsApp
            </span>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="9811223344"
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
              placeholder="Create a password"
              className="w-full h-11 px-3.5 bg-ivory border border-line rounded-[2px] text-sm"
            />
          </label>

          <button
            type="submit"
            className="w-full py-3.5 bg-olive text-ivory text-xs font-semibold uppercase tracking-[0.18em] rounded-[2px] hover:bg-olive-hover"
          >
            Create Account
          </button>
        </form>

        <p className="text-center text-xs text-ink-soft">
          Already have an account?{" "}
          <Link href="/login" className="text-ink underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
