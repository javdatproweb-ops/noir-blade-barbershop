"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Lock } from "lucide-react";

interface LoginFormProps {
  title: string;
  subtitle: string;
  redirectTo: string;
  demoHint: string;
}

export function LoginForm({ title, subtitle, redirectTo, demoHint }: LoginFormProps) {
  const router = useRouter();
  const [login, setLogin] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ login, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Ошибка входа");
        return;
      }
      router.push(redirectTo);
      router.refresh();
    } catch {
      setError("База данных ещё не подключена. Можно посмотреть демо-режим панели.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#09090B] flex items-center justify-center p-5">
      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-[#111114] p-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="mx-auto h-12 w-12 rounded-full border border-[#C9A96E]/50 bg-[#C9A96E]/10 flex items-center justify-center text-[#C9A96E]">
            <Lock className="h-5 w-5" />
          </div>
          <h1 className="font-display text-4xl text-white">{title}</h1>
          <p className="text-xs uppercase tracking-[0.18em] text-zinc-400">{subtitle}</p>
        </div>

        {error && (
          <div className="rounded-xl border border-red-500/35 bg-red-500/10 p-3 text-xs text-red-200">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs uppercase tracking-[0.16em] text-zinc-400 mb-1.5">
              Логин
            </label>
            <input
              type="text"
              required
              value={login}
              onChange={(e) => setLogin(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-[#09090B] px-4 py-3 text-sm text-white focus:border-[#C9A96E] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-[0.16em] text-zinc-400 mb-1.5">
              Пароль
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-[#09090B] px-4 py-3 text-sm text-white focus:border-[#C9A96E] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-[#C9A96E] py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#09090B] hover:bg-[#DFC088] transition disabled:opacity-50"
          >
            {loading ? "Вход..." : "Войти"}
          </button>
        </form>

        <div className="rounded-xl border border-white/10 bg-[#09090B]/60 p-3 text-xs text-zinc-400 flex items-center justify-between gap-3">
          <span>{demoHint}</span>
          <Link href={redirectTo} className="text-[#C9A96E] hover:underline shrink-0">
            Демо →
          </Link>
        </div>

        <p className="text-center text-xs text-zinc-500">
          <Link href="/" className="hover:text-zinc-300">← На главную сайта</Link>
        </p>
      </div>
    </main>
  );
}
