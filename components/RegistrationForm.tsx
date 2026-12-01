"use client";

import { useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  User, Mail, Camera, ShieldCheck, CheckCircle2, AlertCircle,
  PartyPopper, Loader2, Upload, X, BadgeCheck, Copy,
} from "lucide-react";

const ROLES = ["Batsman", "Bowler", "All Rounder", "Wicket Keeper"] as const;
const MAX_MB = 5;
const ALLOWED = ["image/jpeg", "image/png", "image/webp"];

interface Errors { [key: string]: string }
interface Success { registrationId: string; name: string; role: string }

export default function RegistrationForm() {
  const [form, setForm] = useState({
    firstName: "", lastName: "", age: "", role: "", mobile: "",
    guardianName: "", guardianMobile: "",
  });
  const [feeAgreed, setFeeAgreed] = useState(false);
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");
  const [success, setSuccess] = useState<Success | null>(null);
  const [copied, setCopied] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const formTopRef = useRef<HTMLDivElement>(null);

  const ageNum = parseInt(form.age, 10);
  const isMinor = !Number.isNaN(ageNum) && ageNum < 18;

  function set(field: string, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
    setErrors((e) => {
      const { [field]: _drop, ...rest } = e;
      return rest;
    });
  }

  function validateClient(): boolean {
    const e: Errors = {};
    const nameRe = /^[A-Za-zऀ-ॿ][A-Za-zऀ-ॿ\s.'-]{1,39}$/;
    if (!form.firstName.trim()) e.firstName = "Player name is required.";
    else if (!nameRe.test(form.firstName.trim())) e.firstName = "Name must be 2-40 letters.";
    if (!form.lastName.trim()) e.lastName = "Player surname is required.";
    else if (!nameRe.test(form.lastName.trim())) e.lastName = "Surname must be 2-40 letters.";

    const age = parseInt(form.age, 10);
    if (!form.age) e.age = "Age is required.";
    else if (Number.isNaN(age) || age < 5 || age > 80) e.age = "Age must be between 5 and 80.";

    if (!form.role) e.role = "Please select a player role.";

    const mobile = form.mobile.replace(/\D/g, "");
    if (!mobile) e.mobile = "Mobile number is required.";
    else if (!/^[6-9]\d{9}$/.test(mobile)) e.mobile = "Enter a valid 10-digit Indian mobile number.";

    if (!feeAgreed) e.feeAgreed = "You must accept the auction fee declaration to register.";

    if (age < 18) {
      if (!form.guardianName.trim()) e.guardianName = "Parent/guardian name is required for players under 18.";
      if (!form.guardianMobile.trim()) e.guardianMobile = "Guardian mobile is required for players under 18.";
      else if (!/^[6-9]\d{9}$/.test(form.guardianMobile.replace(/\D/g, "")))
        e.guardianMobile = "Enter a valid 10-digit guardian mobile number.";
    }

    if (!photo) e.photo = "Player photograph is required.";

    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function onPhotoChange(file: File | null) {
    setServerError("");
    if (!file) { setPhoto(null); setPhotoPreview(null); return; }
    if (!ALLOWED.includes(file.type)) {
      setErrors((e) => ({ ...e, photo: "Only JPG, JPEG, PNG and WEBP images are allowed." }));
      return;
    }
    if (file.size > MAX_MB * 1024 * 1024) {
      setErrors((e) => ({ ...e, photo: `Image is too large. Maximum ${MAX_MB} MB.` }));
      return;
    }
    setErrors((e) => { const { photo: _p, ...rest } = e; return rest; });
    setPhoto(file);
    setPhotoPreview(URL.createObjectURL(file));
  }

  async function handleSubmit(ev: React.FormEvent) {
    ev.preventDefault();
    setServerError("");
    if (!validateClient()) {
      formTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }

    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append("firstName", form.firstName.trim());
      fd.append("lastName", form.lastName.trim());
      fd.append("age", form.age);
      fd.append("role", form.role);
      fd.append("mobile", form.mobile.replace(/\D/g, ""));
      fd.append("feeAgreed", "true");
      if (isMinor) {
        fd.append("guardianName", form.guardianName.trim());
        fd.append("guardianMobile", form.guardianMobile.replace(/\D/g, ""));
      }
      if (photo) fd.append("photo", photo);

      const res = await fetch("/api/register", { method: "POST", body: fd });
      const data = await res.json();

      if (res.ok && data.ok) {
        setSuccess({
          registrationId: data.registrationId,
          name: data.name,
          role: data.role,
        });
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else if (data.errors) {
        setErrors(data.errors);
        formTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      } else {
        setServerError(data.error ?? "Registration failed. Please try again.");
      }
    } catch {
      setServerError("Network error. Please check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  function copyId() {
    if (!success) return;
    navigator.clipboard?.writeText(success.registrationId);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  }

  // ---------------- SUCCESS SCREEN ----------------
  if (success) {
    return (
      <section id="register" className="relative z-10 mx-auto max-w-2xl px-4 py-24">
        <motion.div
          initial={{ opacity: 0, scale: 0.85, y: 40 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="glass glass-gold border-animated relative overflow-hidden rounded-3xl p-8 text-center sm:p-12"
        >
          {/* confetti burst */}
          {Array.from({ length: 26 }).map((_, i) => (
            <motion.span
              key={i}
              className="absolute left-1/2 top-16 h-2 w-2 rounded-sm"
              style={{
                background: i % 3 === 0 ? "#e8b93a" : i % 3 === 1 ? "#38bdf8" : "#f5d060",
              }}
              initial={{ opacity: 1, x: 0, y: 0, rotate: 0, scale: 1 }}
              animate={{
                opacity: 0,
                x: Math.cos((i / 26) * Math.PI * 2) * (90 + Math.random() * 130),
                y: Math.sin((i / 26) * Math.PI * 2) * (70 + Math.random() * 120) + 60,
                rotate: Math.random() * 320,
                scale: 0.4,
              }}
              transition={{ duration: 1.6 + Math.random(), delay: 0.25, ease: "easeOut" }}
            />
          ))}

          <motion.div
            initial={{ scale: 0, rotate: -30 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 220, damping: 14, delay: 0.15 }}
            className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-400/15 ring-2 ring-emerald-400/50"
          >
            <PartyPopper className="text-emerald-300" size={38} />
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mt-6 font-display text-2xl font-semibold leading-snug text-gold-gradient sm:text-3xl"
          >
            CONGRATULATIONS! YOUR REGISTRATION FOR DPL SEASON 2 HAS BEEN SUCCESSFULLY COMPLETED.
          </motion.h2>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="mt-8 space-y-3 text-left"
          >
            <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3">
              <span className="text-sm text-white/55">Player Name</span>
              <span className="font-semibold text-white">{success.name}</span>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-gold-500/30 bg-gold-500/[0.06] px-4 py-3">
              <span className="text-sm text-white/55">Registration ID</span>
              <button onClick={copyId} className="flex items-center gap-2 font-display text-lg font-bold tracking-widest text-gold-400 transition hover:text-gold-300">
                {success.registrationId}
                {copied ? <CheckCircle2 size={16} className="text-emerald-400" /> : <Copy size={15} />}
              </button>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3">
              <span className="text-sm text-white/55">Player Role</span>
              <span className="font-semibold text-electric-300">{success.role}</span>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-emerald-400/25 bg-emerald-400/[0.07] px-4 py-3">
              <span className="text-sm text-white/55">Registration Status</span>
              <span className="flex items-center gap-1.5 font-semibold tracking-widest text-emerald-300">
                <BadgeCheck size={16} /> REGISTERED
              </span>
            </div>
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.85 }}
            className="mt-6 text-sm text-white/50"
          >
            Save your Registration ID — you will need it on auction day.
          </motion.p>
        </motion.div>
      </section>
    );
  }

  // ---------------- FORM ----------------
  const Err = ({ name }: { name: string }) =>
    errors[name] ? (
      <p className="mt-1.5 flex items-center gap-1.5 text-xs text-red-400">
        <AlertCircle size={13} /> {errors[name]}
      </p>
    ) : null;

  return (
    <section id="register" className="relative z-10 mx-auto max-w-3xl scroll-mt-20 px-4 py-20 sm:py-24">
      <motion.div
        ref={formTopRef}
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.7 }}
        className="text-center"
      >
        <p className="font-display text-sm tracking-[0.45em] text-electric-400">JOIN THE LEAGUE</p>
        <h2 className="mt-3 font-display text-4xl font-bold tracking-wide sm:text-5xl">
          <span className="text-gold-gradient">PLAYER REGISTRATION</span>
        </h2>
        <p className="mt-4 text-white/55">All fields are mandatory. Fill carefully — one registration per mobile number.</p>
        <div className="shimmer-line mx-auto mt-6 w-52" />
      </motion.div>

      <motion.form
        onSubmit={handleSubmit}
        noValidate
        initial={{ opacity: 0, y: 44 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.75, delay: 0.1 }}
        className="glass glass-gold mt-10 space-y-7 rounded-3xl p-6 sm:p-10"
      >
        {serverError && (
          <div className="flex items-start gap-3 rounded-xl border border-red-400/40 bg-red-400/10 px-4 py-3 text-sm text-red-300">
            <AlertCircle size={18} className="mt-0.5 shrink-0" /> {serverError}
          </div>
        )}

        {/* --- Player name --- */}
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="mb-2 flex items-center gap-2 text-sm font-medium text-white/75">
              <User size={15} className="text-gold-400" /> Player Name <span className="text-gold-500">*</span>
            </label>
            <input
              className={`field ${errors.firstName ? "field-error" : ""}`}
              placeholder="e.g. Virat"
              value={form.firstName}
              onChange={(e) => set("firstName", e.target.value)}
              maxLength={40}
              autoComplete="given-name"
            />
            <Err name="firstName" />
          </div>
          <div>
            <label className="mb-2 flex items-center gap-2 text-sm font-medium text-white/75">
              <User size={15} className="text-gold-400" /> Player Surname <span className="text-gold-500">*</span>
            </label>
            <input
              className={`field ${errors.lastName ? "field-error" : ""}`}
              placeholder="e.g. Sharma"
              value={form.lastName}
              onChange={(e) => set("lastName", e.target.value)}
              maxLength={40}
              autoComplete="family-name"
            />
            <Err name="lastName" />
          </div>
        </div>

        {/* --- Age + Role --- */}
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-medium text-white/75">
              Player Age <span className="text-gold-500">*</span>
            </label>
            <input
              type="number" inputMode="numeric" min={5} max={80}
              className={`field ${errors.age ? "field-error" : ""}`}
              placeholder="e.g. 17"
              value={form.age}
              onChange={(e) => set("age", e.target.value)}
            />
            <Err name="age" />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-white/75">
              Player Role <span className="text-gold-500">*</span>
            </label>
            <select
              className={`field ${errors.role ? "field-error" : ""} ${form.role ? "" : "text-white/40"}`}
              value={form.role}
              onChange={(e) => set("role", e.target.value)}
            >
              <option value="" disabled>Select role…</option>
              {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
            <Err name="role" />
          </div>
        </div>

        {/* --- Mobile --- */}
        <div>
          <label className="mb-2 flex items-center gap-2 text-sm font-medium text-white/75">
            <Mail size={15} className="text-gold-400" /> Player Mobile Number <span className="text-gold-500">*</span>
          </label>
          <div className="flex">
            <span className="flex items-center rounded-l-xl border border-r-0 border-white/10 bg-white/[0.06] px-4 text-sm text-white/60">+91</span>
            <input
              type="tel" inputMode="numeric" maxLength={10}
              className={`field rounded-l-none ${errors.mobile ? "field-error" : ""}`}
              placeholder="10-digit mobile number"
              value={form.mobile}
              onChange={(e) => set("mobile", e.target.value.replace(/\D/g, "").slice(0, 10))}
              autoComplete="tel"
            />
          </div>
          <Err name="mobile" />
        </div>

        {/* --- Guardian consent (minors) --- */}
        <AnimatePresence>
          {isMinor && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="rounded-2xl border border-electric-500/30 bg-electric-500/[0.06] p-5">
                <p className="flex items-center gap-2 text-sm font-semibold text-electric-300">
                  <ShieldCheck size={16} /> Parent / Guardian Consent (required for players under 18)
                </p>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div>
                    <input
                      className={`field ${errors.guardianName ? "field-error" : ""}`}
                      placeholder="Parent/Guardian full name *"
                      value={form.guardianName}
                      onChange={(e) => set("guardianName", e.target.value)}
                      maxLength={40}
                    />
                    <Err name="guardianName" />
                  </div>
                  <div>
                    <input
                      type="tel" inputMode="numeric" maxLength={10}
                      className={`field ${errors.guardianMobile ? "field-error" : ""}`}
                      placeholder="Guardian mobile number *"
                      value={form.guardianMobile}
                      onChange={(e) => set("guardianMobile", e.target.value.replace(/\D/g, "").slice(0, 10))}
                    />
                    <Err name="guardianMobile" />
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* --- Photo upload --- */}
        <div>
          <label className="mb-2 flex items-center gap-2 text-sm font-medium text-white/75">
            <Camera size={15} className="text-gold-400" /> Player Photograph <span className="text-gold-500">*</span>
          </label>
          <div
            onClick={() => fileRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { e.preventDefault(); onPhotoChange(e.dataTransfer.files?.[0] ?? null); }}
            className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-white/15 bg-white/[0.03] px-6 py-8 text-center transition hover:border-gold-500/50 hover:bg-gold-500/[0.04]"
          >
            {photoPreview ? (
              <div className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={photoPreview} alt="Preview" className="h-36 w-36 rounded-2xl object-cover ring-2 ring-gold-500/40" />
                <button
                  type="button"
                  aria-label="Remove photo"
                  onClick={(e) => { e.stopPropagation(); onPhotoChange(null); if (fileRef.current) fileRef.current.value = ""; }}
                  className="absolute -right-2 -top-2 rounded-full bg-red-500 p-1 text-white shadow-lg transition hover:bg-red-400"
                >
                  <X size={14} />
                </button>
              </div>
            ) : (
              <>
                <Upload className="text-gold-400" size={30} />
                <p className="mt-3 text-sm text-white/70">Tap to upload your photograph</p>
                <p className="mt-1 text-xs text-white/40">JPG, JPEG, PNG or WEBP · max {MAX_MB} MB</p>
              </>
            )}
            <input
              ref={fileRef}
              type="file"
              accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(e) => onPhotoChange(e.target.files?.[0] ?? null)}
            />
          </div>
          <Err name="photo" />
        </div>

        {/* --- Auction fee declaration --- */}
        <div className={`rounded-2xl border p-5 transition ${errors.feeAgreed ? "border-red-400/50 bg-red-400/[0.05]" : "border-gold-500/30 bg-gold-500/[0.05]"}`}>
          <p className="flex items-center gap-2 font-display text-sm font-semibold tracking-widest text-gold-400">
            <ShieldCheck size={16} /> AUCTION FEE DECLARATION
          </p>
          <blockquote className="mt-3 border-l-2 border-gold-500/60 pl-4 text-sm leading-relaxed text-white/75">
            &ldquo;I understand and agree that if I am selected and purchased by any team during the
            DPL Season 2 player auction, I will be required to pay{" "}
            <span className="font-semibold text-gold-300">₹100 (One Hundred Rupees)</span> as the
            applicable auction participation fee.&rdquo;
          </blockquote>
          <label className="mt-4 flex cursor-pointer items-start gap-3 text-sm text-white/80">
            <input
              type="checkbox"
              checked={feeAgreed}
              onChange={(e) => {
                setFeeAgreed(e.target.checked);
                setErrors((er) => { const { feeAgreed: _f, ...rest } = er; return rest; });
              }}
              className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer accent-[#e8b93a]"
            />
            <span>
              I have read and understood the above declaration and agree to pay ₹100 if purchased
              by any team in the auction. <span className="text-gold-500">*</span>
            </span>
          </label>
          <Err name="feeAgreed" />
        </div>

        {/* --- Privacy notice --- */}
        <p className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-xs leading-relaxed text-white/45">
          <strong className="text-white/65">Privacy notice:</strong> Your name, age, role, mobile
          number and photograph are collected by Devadhiraj Yuva Mandal solely for DPL Season 2
          player registration, team selection and the auction. Your mobile number and photograph
          are visible only to tournament administrators and are never displayed publicly.
        </p>

        {/* --- Submit --- */}
        <motion.button
          type="submit"
          disabled={submitting}
          whileHover={!submitting ? { scale: 1.015 } : undefined}
          whileTap={!submitting ? { scale: 0.985 } : undefined}
          className="btn-gold w-full py-4 font-display text-lg tracking-[0.15em]"
        >
          {submitting ? (
            <><Loader2 size={20} className="animate-spin" /> SUBMITTING…</>
          ) : (
            <>COMPLETE REGISTRATION</>
          )}
        </motion.button>
      </motion.form>
    </section>
  );
}
