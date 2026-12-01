"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Lock, User, Loader2, ShieldAlert, CheckCircle2 } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);
  const [canBootstrap, setCanBootstrap] = useState(false);
  const [bootstrapped, setBootstrapped] = useState(false);

  useEffect(() => {
    // Already logged in? Go straight to dashboard.
    fetch("/api/admin/stats")
      .then((r) => {
        if (r.ok) { router.replace("/admin/dashboard"); return null; }
        return r.json().catch(() => ({}));
      })
      .then((d) => {
        if (d && (d as { error?: string }).error === "Server not configured.") {
          setError("Server is not configured yet. Add Supabase keys to .env.local and restart.");
        }
        setChecking(false);
      })
      .catch(() => setChecking(false));

    // If no admin exists yet, offer first-time setup
    fetch("/api/admin/bootstrap", { method: "HEAD" }).catch(() => {});
    fetch("/api/admin/bootstrap", { method: "OPTIONS" }).catch(() => {});
  }, [router]);

  async function handleBootstrap() {
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/admin/bootstrap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setBootstrapped(true);
        setCanBootstrap(false);
      } else {
        setError(data.error ?? "Setup failed.");
      }
    } catch {
      setError("Network error.");
    } finally {
      setLoading(false);
    }
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        router.replace("/admin/dashboard");
      } else {
        setError(data.error ?? "Login failed.");
        // If this is the very first setup, offer bootstrap
        if (String(data.error ?? "").includes("not configured")) setCanBootstrap(true);
      }
    } catch {
      setError("Network error.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center bg-night-950 px-4">
      <div className="floodlight -left-40 -top-40 bg-[radial-gradient(circle,rgba(232,185,58,0.10),transparent_60%)]" />
      <div className="floodlight -bottom-40 -right-40 bg-[radial-gradient(circle,rgba(14,165,233,0.08),transparent_60%)]" />

      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="glass glass-gold w-full max-w-md rounded-3xl p-8 sm:p-10"
      >
        <div className="text-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logos/dpl-logo.jpg" alt="DPL" className="mx-auto h-16 w-16 rounded-full ring-2 ring-gold-500/40" />
          <h1 className="mt-5 font-display text-2xl font-bold tracking-[0.15em] text-gold-gradient">
            ADMIN LOGIN
          </h1>
          <p className="mt-2 text-xs tracking-[0.3em] text-white/40">DPL SEASON 2 CONTROL CENTER</p>
        </div>

        {checking ? (
          <div className="mt-10 flex justify-center">
            <Loader2 className="animate-spin text-gold-400" size={28} />
          </div>
        ) : bootstrapped ? (
          <div className="mt-8 flex items-start gap-3 rounded-xl border border-emerald-400/40 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-300">
            <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
            Admin account created! Log in with your credentials below.
          </div>
        ) : null}

        {!checking && !bootstrapped && (
          <form onSubmit={handleLogin} className="mt-8 space-y-5">
            {error && (
              <div className="flex items-start gap-3 rounded-xl border border-red-400/40 bg-red-400/10 px-4 py-3 text-sm text-red-300">
                <ShieldAlert size={17} className="mt-0.5 shrink-0" /> {error}
              </div>
            )}
            <div>
              <label className="mb-2 flex items-center gap-2 text-sm text-white/70">
                <User size={14} className="text-gold-400" /> Username
              </label>
              <input
                className="field" value={username} autoComplete="username"
                onChange={(e) => setUsername(e.target.value)} required
              />
            </div>
            <div>
              <label className="mb-2 flex items-center gap-2 text-sm text-white/70">
                <Lock size={14} className="text-gold-400" /> Password
              </label>
              <input
                type="password" className="field" value={password} autoComplete="current-password"
                onChange={(e) => setPassword(e.target.value)} required
              />
            </div>
            <button type="submit" disabled={loading} className="btn-gold w-full py-3.5 font-display tracking-[0.2em]">
              {loading ? <Loader2 size={18} className="animate-spin" /> : "SIGN IN"}
            </button>
          </form>
        )}

        {canBootstrap && !bootstrapped && (
          <div className="mt-6 border-t border-white/10 pt-6">
            <p className="text-center text-xs text-white/45">
              First time? Create the first admin account.
            </p>
            <button onClick={handleBootstrap} disabled={loading} className="btn-ghost mt-3 w-full justify-center">
              CREATE FIRST ADMIN ACCOUNT
            </button>
          </div>
        )}

        <p className="mt-8 text-center text-[11px] text-white/25">
          Authorized personnel only · All access is logged
        </p>
      </motion.div>
    </main>
  );
}
