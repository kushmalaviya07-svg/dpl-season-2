"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Users, Swords, Target, Zap, Shield, LogOut, Search, Filter, Download,
  FileSpreadsheet, FileText, Pencil, Trash2, Camera, Loader2, X,
  ToggleLeft, ToggleRight, Trophy, IndianRupee, RefreshCw, ImagePlus, Check,
} from "lucide-react";

const ROLES = ["Batsman", "Bowler", "All Rounder", "Wicket Keeper"] as const;
const TEAMS = [
  "DEVADHIRAJ WARRIORS", "ROYAL STRIKERS", "THUNDER ELEVEN",
  "GOLDEN SPARTANS", "BLUE TITANS",
];

interface Player {
  id: string;
  registration_id: string;
  first_name: string;
  last_name: string;
  age: number;
  role: string;
  mobile: string;
  photo_path: string | null;
  guardian_name: string | null;
  guardian_mobile: string | null;
  registration_status: string;
  auction_status: string;
  purchasing_team: string | null;
  fee_status: string;
  sold_amount: number | null;
  created_at: string;
}

interface Stats {
  total: number; batsmen: number; bowlers: number; allRounders: number;
  wicketKeepers: number; sold: number; unsold: number; available: number;
  feesPaid: number; feesPending: number; registrationOpen: boolean;
  recent: Partial<Player>[];
}

const ROLE_ICON: Record<string, React.ReactNode> = {
  Batsman: <Swords size={18} />,
  Bowler: <Target size={18} />,
  "All Rounder": <Zap size={18} />,
  "Wicket Keeper": <Shield size={18} />,
};

export default function Dashboard() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<Stats | null>(null);
  const [players, setPlayers] = useState<Player[]>([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("ALL");
  const [minAge, setMinAge] = useState("");
  const [maxAge, setMaxAge] = useState("");
  const [sort, setSort] = useState("newest");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [editPlayer, setEditPlayer] = useState<Player | null>(null);
  const [photoPlayer, setPhotoPlayer] = useState<Player | null>(null);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [photoLoading, setPhotoLoading] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<Player | null>(null);
  const [exporting, setExporting] = useState("");
  const [sponsorUploading, setSponsorUploading] = useState("");
  const [sponsorMsg, setSponsorMsg] = useState("");
  const [tab, setTab] = useState<"players" | "auction" | "exports" | "sponsors">("players");

  const authFetch = useCallback(
    (url: string, opts?: RequestInit) => fetch(url, { ...opts, credentials: "same-origin" }),
    []
  );

  const loadAll = useCallback(async () => {
    try {
      const [sRes, pRes] = await Promise.all([authFetch("/api/admin/stats"), authFetch("/api/admin/players")]);
      if (sRes.status === 401) { router.replace("/admin"); return; }
      const s = await sRes.json();
      const p = await pRes.json();
      setStats(s);
      setPlayers(p.players ?? []);
      setTotal(p.total ?? 0);
    } finally {
      setLoading(false);
    }
  }, [authFetch, router]);

  useEffect(() => { loadAll(); }, [loadAll]);

  // Debounced search reload
  useEffect(() => {
    const t = setTimeout(async () => {
      const params = new URLSearchParams({ search, role, sort });
      if (minAge) params.set("minAge", minAge);
      if (maxAge) params.set("maxAge", maxAge);
      const res = await authFetch(`/api/admin/players?${params}`);
      if (res.status === 401) { router.replace("/admin"); return; }
      const d = await res.json();
      setPlayers(d.players ?? []);
      setTotal(d.total ?? 0);
    }, 350);
    return () => clearTimeout(t);
  }, [search, role, minAge, maxAge, sort, authFetch, router]);

  async function patchPlayer(id: string, body: Record<string, unknown>) {
    setBusyId(id);
    try {
      const res = await authFetch(`/api/admin/players/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        const { player } = await res.json();
        setPlayers((list) => list.map((p) => (p.id === id ? player : p)));
        loadAll();
      }
    } finally {
      setBusyId(null);
    }
  }

  async function deletePlayer(id: string) {
    setBusyId(id);
    try {
      const res = await authFetch(`/api/admin/players/${id}`, { method: "DELETE" });
      if (res.ok) {
        setPlayers((list) => list.filter((p) => p.id !== id));
        setConfirmDelete(null);
        loadAll();
      }
    } finally {
      setBusyId(null);
    }
  }

  async function openPhoto(p: Player) {
    setPhotoPlayer(p);
    setPhotoUrl(null);
    setPhotoLoading(true);
    const res = await authFetch(`/api/admin/players/${p.id}/photo`);
    const d = await res.json();
    setPhotoUrl(res.ok ? d.url : null);
    setPhotoLoading(false);
  }

  async function exportData(scope: string, format: "xlsx" | "csv") {
    setExporting(scope + format);
    try {
      const res = await authFetch(`/api/admin/export?scope=${scope}&format=${format}`);
      if (res.status === 401) { router.replace("/admin"); return; }
      const blob = await res.blob();
      const cd = res.headers.get("Content-Disposition") ?? "";
      const m = cd.match(/filename="?([^"]+)"?/);
      const name = m ? m[1] : `DPL2-${scope}.${format}`;
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = name;
      a.click();
      URL.revokeObjectURL(a.href);
    } finally {
      setExporting("");
    }
  }

  async function toggleRegistration() {
    if (!stats) return;
    await authFetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ registrationOpen: !stats.registrationOpen }),
    });
    loadAll();
  }

  async function uploadSponsorLogo(slot: string, file: File) {
    setSponsorUploading(slot);
    setSponsorMsg("");
    try {
      const fd = new FormData();
      fd.append("slot", slot);
      fd.append("logo", file);
      const res = await authFetch("/api/admin/sponsors", { method: "POST", body: fd });
      const d = await res.json();
      setSponsorMsg(res.ok ? `✅ Logo updated successfully.` : `❌ ${d.error ?? "Upload failed."}`);
    } finally {
      setSponsorUploading("");
    }
  }

  async function logout() {
    await authFetch("/api/admin/login", { method: "DELETE" });
    router.replace("/admin");
  }

  const statCards = useMemo(
    () => stats && [
      { label: "TOTAL PLAYERS", value: stats.total, icon: <Users size={20} />, color: "text-gold-400" },
      { label: "BATSMEN", value: stats.batsmen, icon: <Swords size={20} />, color: "text-electric-300" },
      { label: "BOWLERS", value: stats.bowlers, icon: <Target size={20} />, color: "text-electric-300" },
      { label: "ALL ROUNDERS", value: stats.allRounders, icon: <Zap size={20} />, color: "text-electric-300" },
      { label: "WICKET KEEPERS", value: stats.wicketKeepers, icon: <Shield size={20} />, color: "text-electric-300" },
      { label: "SOLD", value: stats.sold, icon: <Trophy size={20} />, color: "text-emerald-300" },
      { label: "UNSOLD", value: stats.unsold, icon: <X size={20} />, color: "text-red-300" },
      { label: "AVAILABLE", value: stats.available, icon: <RefreshCw size={20} />, color: "text-gold-400" },
      { label: "FEES PAID", value: stats.feesPaid, icon: <IndianRupee size={20} />, color: "text-emerald-300" },
      { label: "FEES PENDING", value: stats.feesPending, icon: <IndianRupee size={20} />, color: "text-amber-300" },
    ],
    [stats]
  );

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-night-950">
        <Loader2 className="animate-spin text-gold-400" size={40} />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-night-950 pb-20">
      {/* -------- Top bar -------- */}
      <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-night-950/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logos/dpl-logo.jpg" alt="DPL" className="h-9 w-9 rounded-full ring-1 ring-gold-500/40" />
            <div>
              <p className="font-display text-sm font-semibold tracking-[0.12em] text-gold-gradient">DPL SEASON 2</p>
              <p className="text-[10px] tracking-[0.25em] text-white/40">ADMIN CONTROL CENTER</p>
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <button onClick={toggleRegistration} className="btn-ghost !px-3 !py-2 text-xs">
              {stats?.registrationOpen ? (
                <><ToggleRight size={16} className="text-emerald-400" /> <span className="hidden sm:inline">Registration: OPEN</span></>
              ) : (
                <><ToggleLeft size={16} className="text-red-400" /> <span className="hidden sm:inline">Registration: CLOSED</span></>
              )}
            </button>
            <button onClick={logout} className="btn-ghost !px-3 !py-2 text-xs hover:!border-red-400/40 hover:!text-red-300">
              <LogOut size={15} /> <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
        {/* tabs */}
        <div className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 pb-2 text-sm">
          {([
            ["players", "Players"],
            ["auction", "Auction"],
            ["exports", "Excel / Data"],
            ["sponsors", "Sponsor Logos"],
          ] as const).map(([k, label]) => (
            <button
              key={k}
              onClick={() => setTab(k)}
              className={`whitespace-nowrap rounded-lg px-4 py-2 font-medium transition ${
                tab === k ? "bg-gold-500/15 text-gold-300 ring-1 ring-gold-500/40" : "text-white/50 hover:bg-white/5 hover:text-white/80"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4">
        {/* -------- Overview stats -------- */}
        <section className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {statCards?.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              className="glass rounded-2xl p-4"
            >
              <div className={`flex items-center gap-2 ${s.color}`}>{s.icon}</div>
              <p className="mt-2 font-display text-3xl font-bold text-white">{s.value}</p>
              <p className="mt-1 text-[10px] font-medium tracking-[0.18em] text-white/40">{s.label}</p>
            </motion.div>
          ))}
        </section>

        {/* -------- Recent registrations -------- */}
        {tab === "players" && (
          <section className="mt-8">
            <h2 className="font-display text-lg tracking-[0.15em] text-white/80">RECENT REGISTRATIONS</h2>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {stats?.recent.map((p, i) => (
                <div key={i} className="glass flex items-center justify-between rounded-xl px-4 py-3 text-sm">
                  <span className="text-white/80">
                    {p.first_name} {p.last_name}
                    <span className="ml-2 text-white/35">· {p.role}</span>
                  </span>
                  <span className="font-mono text-xs text-gold-400">{p.registration_id}</span>
                </div>
              ))}
              {stats?.recent.length === 0 && (
                <p className="col-span-2 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-6 text-center text-sm text-white/40">
                  No registrations yet. Share the website link with players!
                </p>
              )}
            </div>
          </section>
        )}

        {/* -------- Filters -------- */}
        {(tab === "players" || tab === "auction") && (
          <section className="glass mt-6 flex flex-wrap items-center gap-3 rounded-2xl p-4">
            <div className="relative min-w-[200px] flex-1">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/35" />
              <input
                className="field !py-2.5 pl-9"
                placeholder="Search by name or DPL2-XXXXX…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <select className="field !w-auto !py-2.5" value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="ALL">All Roles</option>
              {ROLES.map((r) => <option key={r}>{r}</option>)}
            </select>
            <div className="flex items-center gap-2">
              <input className="field !w-20 !py-2.5" placeholder="Min age" inputMode="numeric" value={minAge} onChange={(e) => setMinAge(e.target.value.replace(/\D/g, ""))} />
              <span className="text-white/30">–</span>
              <input className="field !w-20 !py-2.5" placeholder="Max age" inputMode="numeric" value={maxAge} onChange={(e) => setMaxAge(e.target.value.replace(/\D/g, ""))} />
            </div>
            <select className="field !w-auto !py-2.5" value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="name">Name A–Z</option>
            </select>
            <span className="ml-auto text-xs text-white/40">{total} player{total === 1 ? "" : "s"}</span>
          </section>
        )}

        {/* -------- PLAYERS TAB -------- */}
        {tab === "players" && (
          <section className="mt-6 space-y-3">
            <AnimatePresence>
              {players.map((p) => (
                <motion.div
                  key={p.id}
                  layout
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  className="glass flex flex-wrap items-center gap-4 rounded-2xl p-4"
                >
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white/5 ring-1 ring-white/10">
                    {p.photo_path ? (
                      <button onClick={() => openPhoto(p)} title="View photo" className="flex h-full w-full items-center justify-center text-electric-300 hover:bg-white/10">
                        <Camera size={18} />
                      </button>
                    ) : (
                      <Users size={20} className="text-white/25" />
                    )}
                  </div>

                  <div className="min-w-[180px] flex-1">
                    <p className="font-semibold text-white">
                      {p.first_name} {p.last_name}
                      <span className="ml-2 font-mono text-xs text-gold-400">{p.registration_id}</span>
                    </p>
                    <p className="mt-0.5 flex flex-wrap gap-x-3 text-xs text-white/45">
                      <span>{p.age} yrs</span>
                      <span className="flex items-center gap-1 text-electric-300">{ROLE_ICON[p.role]}{p.role}</span>
                      <span>📱 {p.mobile}</span>
                      {p.registration_status === "REJECTED" && <span className="text-red-400">REJECTED</span>}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className={`rounded-full px-3 py-1 text-[10px] font-bold tracking-widest ${
                      p.auction_status === "SOLD" ? "bg-emerald-400/15 text-emerald-300"
                      : p.auction_status === "UNSOLD" ? "bg-red-400/15 text-red-300"
                      : "bg-gold-500/15 text-gold-300"
                    }`}>
                      {p.auction_status}
                    </span>
                    <button onClick={() => setEditPlayer(p)} className="btn-ghost !p-2" title="Edit">
                      <Pencil size={15} />
                    </button>
                    <button onClick={() => setConfirmDelete(p)} className="btn-ghost !p-2 hover:!border-red-400/50 hover:!text-red-300" title="Delete">
                      <Trash2 size={15} />
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
            {players.length === 0 && (
              <p className="glass rounded-2xl px-4 py-10 text-center text-sm text-white/40">
                No players match the current filters.
              </p>
            )}
          </section>
        )}

        {/* -------- AUCTION TAB -------- */}
        {tab === "auction" && (
          <section className="mt-6 space-y-3">
            {players.map((p) => (
              <div key={p.id} className="glass rounded-2xl p-4">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-mono text-xs text-gold-400">{p.registration_id}</span>
                  <span className="font-semibold text-white">{p.first_name} {p.last_name}</span>
                  <span className="text-xs text-white/45">{p.age} yrs · {p.role}</span>
                  <span className={`rounded-full px-3 py-1 text-[10px] font-bold tracking-widest ${
                    p.auction_status === "SOLD" ? "bg-emerald-400/15 text-emerald-300"
                    : p.auction_status === "UNSOLD" ? "bg-red-400/15 text-red-300"
                    : "bg-gold-500/15 text-gold-300"
                  }`}>{p.auction_status}</span>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  {(["AVAILABLE", "SOLD", "UNSOLD"] as const).map((st) => (
                    <button
                      key={st}
                      disabled={busyId === p.id}
                      onClick={() => patchPlayer(p.id, { auctionStatus: st })}
                      className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                        p.auction_status === st
                          ? "bg-gold-500 text-black"
                          : "border border-white/15 text-white/60 hover:border-gold-500/50 hover:text-white"
                      }`}
                    >
                      {st}
                    </button>
                  ))}

                  {p.auction_status === "SOLD" && (
                    <>
                      <select
                        className="field !w-auto !py-1.5 text-xs"
                        value={p.purchasing_team ?? ""}
                        onChange={(e) => patchPlayer(p.id, { purchasingTeam: e.target.value })}
                      >
                        <option value="" disabled>Select team…</option>
                        {TEAMS.map((t) => <option key={t}>{t}</option>)}
                      </select>
                      <input
                        className="field !w-28 !py-1.5 text-xs"
                        placeholder="Amount ₹"
                        defaultValue={p.sold_amount ?? ""}
                        onBlur={(e) => {
                          if (e.target.value !== String(p.sold_amount ?? ""))
                            patchPlayer(p.id, { soldAmount: e.target.value });
                        }}
                      />
                    </>
                  )}

                  <button
                    onClick={() => patchPlayer(p.id, { feeStatus: p.fee_status === "PAID" ? "PENDING" : "PAID" })}
                    className={`ml-auto flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      p.fee_status === "PAID"
                        ? "bg-emerald-400/15 text-emerald-300 ring-1 ring-emerald-400/40"
                        : "border border-amber-400/40 text-amber-300 hover:bg-amber-400/10"
                    }`}
                  >
                    <IndianRupee size={13} />
                    ₹100 FEE: {p.fee_status}
                    {p.fee_status === "PAID" && <Check size={13} />}
                  </button>
                </div>
              </div>
            ))}
            {players.length === 0 && (
              <p className="glass rounded-2xl px-4 py-10 text-center text-sm text-white/40">
                No players yet.
              </p>
            )}
          </section>
        )}

        {/* -------- EXPORTS TAB -------- */}
        {tab === "exports" && (
          <section className="mt-6 grid gap-4 sm:grid-cols-2">
            <motion.button
              whileHover={{ scale: 1.015 }}
              onClick={() => exportData("all", "xlsx")}
              disabled={exporting !== ""}
              className="glass glass-gold col-span-full flex items-center justify-center gap-3 rounded-2xl p-8 font-display text-xl tracking-[0.12em] text-gold-300 transition hover:shadow-[0_0_40px_rgba(232,185,58,0.15)]"
            >
              {exporting === "allxlsx" ? <Loader2 className="animate-spin" size={22} /> : <FileSpreadsheet size={26} />}
              EXPORT ALL PLAYERS TO EXCEL (.xlsx)
            </motion.button>

            {[
              ["batsmen", "Batsmen", "xlsx"],
              ["bowlers", "Bowlers", "xlsx"],
              ["allrounders", "All Rounders", "xlsx"],
              ["wicketkeepers", "Wicket Keepers", "xlsx"],
              ["auction", "Auction Report", "xlsx"],
              ["all", "All Players (CSV)", "csv"],
            ].map(([scope, label, fmt]) => (
              <button
                key={scope + fmt}
                onClick={() => exportData(scope, fmt as "xlsx" | "csv")}
                disabled={exporting !== ""}
                className="glass flex items-center justify-between rounded-2xl p-5 text-left transition hover:border-gold-500/40"
              >
                <span className="flex items-center gap-3 text-sm font-medium text-white/80">
                  {fmt === "csv" ? <FileText size={18} className="text-electric-300" /> : <Download size={18} className="text-gold-400" />}
                  Export {label}
                </span>
                {exporting === scope + fmt ? (
                  <Loader2 size={16} className="animate-spin text-gold-400" />
                ) : (
                  <span className="text-[10px] font-bold tracking-widest text-white/35">.{fmt.toUpperCase()}</span>
                )}
              </button>
            ))}
          </section>
        )}

        {/* -------- SPONSORS TAB -------- */}
        {tab === "sponsors" && (
          <section className="mt-6">
            {sponsorMsg && (
              <p className="glass mb-4 rounded-xl px-4 py-3 text-sm text-white/80">{sponsorMsg}</p>
            )}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[
                ["devadhiraj", "DEVADHIRAJ YUVA MANDAL"],
                ["rupali-creation", "RUPLAI CREATION"],
                ["korian-chemical", "KORIAN CHEMICAL"],
                ["rasayano-bond", "RASAYANO BOND WITH CHEMISTRY"],
                ["pm-warriors", "PM WARRIOR"],
              ].map(([slot, label]) => (
                <label
                  key={slot}
                  className="glass flex cursor-pointer flex-col items-center rounded-2xl p-6 text-center transition hover:border-gold-500/40"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/logos/${slot}.jpg`} alt={label} className="h-24 w-24 rounded-xl object-contain" />
                  <p className="mt-4 text-sm font-medium text-white/75">{label}</p>
                  <p className="mt-2 flex items-center gap-1.5 text-xs text-gold-400">
                    {sponsorUploading === slot ? (
                      <><Loader2 size={13} className="animate-spin" /> Uploading…</>
                    ) : (
                      <><ImagePlus size={13} /> Click to replace logo (PNG/JPG/SVG)</>
                    )}
                  </p>
                  <input
                    type="file"
                    accept=".png,.jpg,.jpeg,.webp,.svg"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) uploadSponsorLogo(slot, f);
                      e.target.value = "";
                    }}
                  />
                </label>
              ))}
            </div>
            <p className="mt-4 text-xs text-white/35">
              Uploaded logos are stored in Supabase Storage and appear on the public site immediately.
              The bundled originals remain as fallback.
            </p>
          </section>
        )}
      </div>

      {/* -------- Edit modal -------- */}
      <AnimatePresence>
        {editPlayer && (
          <EditModal
            player={editPlayer}
            busy={busyId === editPlayer.id}
            authFetch={authFetch}
            onClose={() => setEditPlayer(null)}
            onSaved={(player) => {
              setPlayers((list) => list.map((p) => (p.id === player.id ? player : p)));
              setEditPlayer(null);
              loadAll();
            }}
          />
        )}
      </AnimatePresence>

      {/* -------- Photo modal -------- */}
      <AnimatePresence>
        {photoPlayer && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setPhotoPlayer(null)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }}
              className="glass relative max-h-[85vh] max-w-sm rounded-2xl p-4"
              onClick={(e) => e.stopPropagation()}
            >
              <button onClick={() => setPhotoPlayer(null)} className="absolute -right-3 -top-3 rounded-full bg-red-500 p-1.5 text-white">
                <X size={16} />
              </button>
              {photoLoading ? (
                <div className="flex h-72 w-72 items-center justify-center"><Loader2 className="animate-spin text-gold-400" size={30} /></div>
              ) : photoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={photoUrl} alt="Player" className="max-h-[70vh] rounded-xl object-contain" />
              ) : (
                <p className="p-8 text-sm text-white/50">Photo could not be loaded.</p>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* -------- Delete confirmation -------- */}
      <AnimatePresence>
        {confirmDelete && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setConfirmDelete(null)}
          >
            <motion.div
              initial={{ scale: 0.92 }} animate={{ scale: 1 }}
              className="glass w-full max-w-sm rounded-2xl border border-red-400/30 p-7 text-center"
              onClick={(e) => e.stopPropagation()}
            >
              <Trash2 size={30} className="mx-auto text-red-400" />
              <h3 className="mt-4 font-display text-lg font-semibold text-white">Delete registration?</h3>
              <p className="mt-2 text-sm text-white/55">
                This permanently removes <strong>{confirmDelete.first_name} {confirmDelete.last_name}</strong>{" "}
                ({confirmDelete.registration_id}) and their photo. This cannot be undone.
              </p>
              <div className="mt-6 flex gap-3">
                <button onClick={() => setConfirmDelete(null)} className="btn-ghost flex-1 justify-center">Cancel</button>
                <button
                  onClick={() => deletePlayer(confirmDelete.id)}
                  disabled={busyId === confirmDelete.id}
                  className="btn-gold flex-1 justify-center !bg-gradient-to-br !from-red-500 !to-red-600 !text-white hover:!from-red-400"
                >
                  {busyId === confirmDelete.id ? <Loader2 size={16} className="animate-spin" /> : "Delete"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}

/* ---------------- Edit modal ---------------- */
function EditModal({
  player, busy, authFetch, onClose, onSaved,
}: {
  player: Player;
  busy: boolean;
  authFetch: (url: string, opts?: RequestInit) => Promise<Response>;
  onClose: () => void;
  onSaved: (p: Player) => void;
}) {
  const [form, setForm] = useState({
    firstName: player.first_name,
    lastName: player.last_name,
    age: String(player.age),
    role: player.role,
    mobile: player.mobile,
    guardianName: player.guardian_name ?? "",
    guardianMobile: player.guardian_mobile ?? "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function save() {
    setErrors({});
    const res = await authFetch(`/api/admin/players/${player.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ profile: true, ...form }),
    });
    const d = await res.json();
    if (res.ok) onSaved(d.player);
    else if (d.errors) setErrors(d.errors);
    else setErrors({ _global: d.error ?? "Update failed." });
  }

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/80 p-4 backdrop-blur-sm"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.94, y: 24 }} animate={{ scale: 1, y: 0 }}
        className="glass glass-gold my-8 w-full max-w-lg rounded-2xl p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h3 className="font-display text-lg tracking-[0.12em] text-gold-300">
            EDIT · {player.registration_id}
          </h3>
          <button onClick={onClose} className="text-white/40 hover:text-white"><X size={20} /></button>
        </div>

        {errors._global && <p className="mt-4 rounded-lg bg-red-400/10 px-4 py-2 text-sm text-red-300">{errors._global}</p>}

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {([
            ["firstName", "Player Name", "text"],
            ["lastName", "Surname", "text"],
            ["age", "Age", "number"],
            ["role", "Role", "role"],
            ["mobile", "Mobile (10 digits)", "tel"],
            ["guardianName", "Guardian (if minor)", "text"],
            ["guardianMobile", "Guardian mobile", "tel"],
          ] as const).map(([key, label, type]) => (
            <div key={key} className={key === "guardianMobile" ? "sm:col-span-2" : ""}>
              <label className="mb-1.5 block text-xs font-medium text-white/60">{label}</label>
              {type === "role" ? (
                <select className="field" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                  {ROLES.map((r) => <option key={r}>{r}</option>)}
                </select>
              ) : (
                <input
                  className={`field ${errors[key] ? "field-error" : ""}`}
                  type={type}
                  value={form[key]}
                  maxLength={key === "mobile" || key === "guardianMobile" ? 10 : undefined}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      [key]:
                        key === "mobile" || key === "guardianMobile"
                          ? e.target.value.replace(/\D/g, "").slice(0, 10)
                          : e.target.value,
                    })
                  }
                />
              )}
              {errors[key] && <p className="mt-1 text-xs text-red-400">{errors[key]}</p>}
            </div>
          ))}
        </div>

        <div className="mt-7 flex gap-3">
          <button onClick={onClose} className="btn-ghost flex-1 justify-center">Cancel</button>
          <button onClick={save} disabled={busy} className="btn-gold flex-1 justify-center">
            {busy ? <Loader2 size={16} className="animate-spin" /> : "Save changes"}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
