"use client";

import Link from "next/link";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    // Email optional — legacy env-password flow (Ben + Madie) still works
    // password-only. New staff (Raidas, Tyler, etc.) supply email+password.
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: email.trim() || undefined, password }),
    });

    if (res.ok) {
      // Owner lands on the daily review (money maker + vehicle pitches).
      const j = await res.json().catch(() => ({}));
      router.push(j.role === "owner" ? "/dashboard/review" : "/dashboard");
    } else {
      const j = await res.json().catch(() => ({ error: "Invalid email or password" }));
      setError(j.error || "Invalid email or password");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-[#050a14] flex items-center justify-center p-6">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[500px] h-[500px] rounded-full bg-blue-electric/10 blur-[150px]" />
      </div>

      <div className="relative z-10 w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-electric to-blue-deep mx-auto mb-4 flex items-center justify-center">
            <span className="text-2xl">🔒</span>
          </div>
          <h1 className="text-2xl font-bold">BlueJays Admin</h1>
          <p className="text-muted text-sm mt-2">Enter your password to access the dashboard</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email (optional for Ben + Madie)"
            className="w-full h-12 px-4 rounded-xl bg-surface border border-border text-foreground placeholder:text-muted/50"
            autoComplete="username"
          />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            className="w-full h-12 px-4 rounded-xl bg-surface border border-border text-foreground placeholder:text-muted/50"
            autoComplete="current-password"
            autoFocus
          />
          {error && <p className="text-red-400 text-sm">{error}</p>}
          <button
            type="submit"
            disabled={loading || !password}
            className="w-full h-12 rounded-xl bg-blue-electric text-white font-semibold disabled:opacity-50 hover:bg-blue-deep transition-colors"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <p className="text-center text-muted text-xs mt-8">
          <Link href="/" className="hover:text-foreground transition-colors">
            &larr; Back to portfolio
          </Link>
        </p>
      </div>
    </div>
  );
}
