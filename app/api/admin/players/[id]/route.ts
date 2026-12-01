import { NextResponse } from "next/server";
import { getAdminClient } from "@/lib/supabase";
import { requireAdmin } from "@/lib/session";
import { validateRegistration, ROLES, AUCTION_STATUSES, FEE_STATUSES, REGISTRATION_STATUSES } from "@/lib/validation";

export const runtime = "nodejs";

type Ctx = { params: { id: string } };

/** GET single player (admin only) */
export async function GET(_req: Request, ctx: Ctx) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const admin = getAdminClient();
  if (!admin) return NextResponse.json({ error: "Server not configured." }, { status: 503 });

  const { data, error } = await admin
    .from("players")
    .select("*")
    .eq("id", ctx.params.id)
    .maybeSingle();

  if (error || !data) return NextResponse.json({ error: "Player not found." }, { status: 404 });
  return NextResponse.json({ player: data });
}

/** PATCH — edit player details / auction status / fee status (admin only) */
export async function PATCH(req: Request, ctx: Ctx) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const admin = getAdminClient();
  if (!admin) return NextResponse.json({ error: "Server not configured." }, { status: 503 });

  const body = await req.json();
  const update: Record<string, unknown> = {};

  // Full profile edit (name/age/role/mobile/guardian)
  if (body.profile === true) {
    const validation = validateRegistration({
      ...body,
      feeAgreed: true,
    });
    if (!validation.ok || !validation.data) {
      return NextResponse.json({ errors: validation.errors }, { status: 400 });
    }
    const d = validation.data;
    update.first_name = d.firstName;
    update.last_name = d.lastName;
    update.age = d.age;
    update.role = d.role;
    update.mobile = d.mobile;
    update.guardian_name = d.guardianName;
    update.guardian_mobile = d.guardianMobile;
  }

  if (typeof body.firstName === "string" && body.firstName.trim() && body.profile !== true)
    update.first_name = body.firstName.trim();
  if (typeof body.lastName === "string" && body.lastName.trim() && body.profile !== true)
    update.last_name = body.lastName.trim();

  if (body.registrationStatus && REGISTRATION_STATUSES.includes(body.registrationStatus))
    update.registration_status = body.registrationStatus;

  if (body.auctionStatus && AUCTION_STATUSES.includes(body.auctionStatus)) {
    update.auction_status = body.auctionStatus;
    // Reset team/fee when moving back to AVAILABLE or UNSOLD
    if (body.auctionStatus !== "SOLD") {
      update.purchasing_team = null;
      update.sold_amount = null;
      if (body.feeStatus !== "PAID") update.fee_status = "PENDING";
    }
  }

  if (body.purchasingTeam !== undefined && typeof body.purchasingTeam === "string")
    update.purchasing_team = body.purchasingTeam.trim() || null;

  if (body.feeStatus && FEE_STATUSES.includes(body.feeStatus)) update.fee_status = body.feeStatus;

  if (body.soldAmount !== undefined) {
    const n = parseInt(String(body.soldAmount), 10);
    update.sold_amount = Number.isNaN(n) ? null : n;
  }

  if (Object.keys(update).length === 0) {
    return NextResponse.json({ error: "Nothing to update." }, { status: 400 });
  }

  const { data, error } = await admin
    .from("players")
    .update(update)
    .eq("id", ctx.params.id)
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ player: data });
}

/** DELETE — remove registration (admin only, photo cleaned up too) */
export async function DELETE(_req: Request, ctx: Ctx) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const admin = getAdminClient();
  if (!admin) return NextResponse.json({ error: "Server not configured." }, { status: 503 });

  const { data: player } = await admin
    .from("players")
    .select("photo_path")
    .eq("id", ctx.params.id)
    .maybeSingle();

  const { error } = await admin.from("players").delete().eq("id", ctx.params.id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  if (player?.photo_path) {
    await admin.storage.from("player-photos").remove([player.photo_path]);
  }

  return NextResponse.json({ ok: true });
}
