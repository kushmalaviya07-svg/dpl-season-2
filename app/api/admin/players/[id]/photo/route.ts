import { NextResponse } from "next/server";
import { getAdminClient } from "@/lib/supabase";
import { requireAdmin } from "@/lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Returns a short-lived signed URL for a player photo.
 * Photos are in a PRIVATE bucket — only admins can view them,
 * and only through expiring signed URLs generated server-side.
 */
export async function GET(_req: Request, ctx: { params: { id: string } }) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const admin = getAdminClient();
  if (!admin) return NextResponse.json({ error: "Server not configured." }, { status: 503 });

  const { data: player } = await admin
    .from("players")
    .select("photo_path")
    .eq("id", ctx.params.id)
    .maybeSingle();

  if (!player?.photo_path) {
    return NextResponse.json({ error: "No photo uploaded." }, { status: 404 });
  }

  const { data, error } = await admin.storage
    .from("player-photos")
    .createSignedUrl(player.photo_path, 60 * 10); // 10 minutes

  if (error || !data) {
    return NextResponse.json({ error: "Could not generate photo URL." }, { status: 500 });
  }

  return NextResponse.json({ url: data.signedUrl });
}
