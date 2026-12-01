import { NextResponse } from "next/server";
import { getAdminClient } from "@/lib/supabase";
import { requireAdmin } from "@/lib/session";
import { rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const maxDuration = 60;

const SPONSOR_SLOTS = [
  { id: "devadhiraj", label: "DEVADHIRAJ YUVA MANDAL (Title Sponsor & Managed By)" },
  { id: "rupali-creation", label: "RUPLAI CREATION" },
  { id: "korian-chemical", label: "KORIAN CHEMICAL" },
  { id: "rasayano-bond", label: "RASAYANO BOND WITH CHEMISTRY" },
  { id: "pm-warriors", label: "PM WARRIOR" },
] as const;

const ALLOWED_TYPES = ["image/png", "image/jpeg", "image/webp", "image/svg+xml"];
const MAX_LOGO_BYTES = 4 * 1024 * 1024;

/** GET current sponsor logo URLs (public bucket, so plain public URLs) */
export async function GET() {
  const admin = getAdminClient();
  if (!admin) {
    // Site still works with the bundled default logos
    return NextResponse.json({
      sponsors: SPONSOR_SLOTS.map((s) => ({ id: s.id, label: s.label, url: `/logos/${s.id}.jpg`, custom: false })),
    });
  }

  const { data: files } = await admin.storage.from("sponsor-logos").list("", {
    limit: 100,
  });

  const sponsors = SPONSOR_SLOTS.map((slot) => {
    const file = files?.find(
      (f) => f.name.startsWith(slot.id + ".") || f.name === slot.id
    );
    if (file) {
      const { data } = admin.storage.from("sponsor-logos").getPublicUrl(file.name);
      return { id: slot.id, label: slot.label, url: data.publicUrl, custom: true };
    }
    return { id: slot.id, label: slot.label, url: `/logos/${slot.id}.jpg`, custom: false };
  });

  return NextResponse.json({ sponsors });
}

/** POST — upload/replace one sponsor logo (admin only) */
export async function POST(req: Request) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!rateLimit("sponsor-upload", 20, 60 * 60 * 1000))
    return NextResponse.json({ error: "Too many uploads. Try later." }, { status: 429 });

  const admin = getAdminClient();
  if (!admin) return NextResponse.json({ error: "Server not configured." }, { status: 503 });

  const form = await req.formData();
  const slotId = String(form.get("slot") ?? "");
  const file = form.get("logo");

  const slot = SPONSOR_SLOTS.find((s) => s.id === slotId);
  if (!slot) return NextResponse.json({ error: "Unknown sponsor slot." }, { status: 400 });
  if (!(file instanceof File) || file.size === 0)
    return NextResponse.json({ error: "Please choose a logo file." }, { status: 400 });
  if (!ALLOWED_TYPES.includes(file.type))
    return NextResponse.json({ error: "Only PNG, JPG, WEBP or SVG files are allowed." }, { status: 400 });
  if (file.size > MAX_LOGO_BYTES)
    return NextResponse.json({ error: "Logo must be under 4 MB." }, { status: 400 });

  const ext =
    file.type === "image/svg+xml" ? "svg"
    : file.type === "image/png" ? "png"
    : file.type === "image/webp" ? "webp" : "jpg";
  const path = `${slot.id}.${ext}`;

  // Remove any previous version in any format
  const { data: existing } = await admin.storage.from("sponsor-logos").list("");
  const stale = existing?.filter((f) => f.name.startsWith(slot.id + ".")).map((f) => f.name) ?? [];
  if (stale.length) await admin.storage.from("sponsor-logos").remove(stale);

  const bytes = await file.arrayBuffer();
  const { error } = await admin.storage
    .from("sponsor-logos")
    .upload(path, bytes, { contentType: file.type, upsert: true });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const { data } = admin.storage.from("sponsor-logos").getPublicUrl(path);
  return NextResponse.json({ ok: true, url: data.publicUrl, label: slot.label });
}
