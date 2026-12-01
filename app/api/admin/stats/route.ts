import { NextResponse } from "next/server";
import { getAdminClient } from "@/lib/supabase";
import { requireAdmin } from "@/lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Dashboard overview stats (admin only) */
export async function GET() {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const admin = getAdminClient();
  if (!admin) return NextResponse.json({ error: "Server not configured." }, { status: 503 });

  const { data: players, error } = await admin
    .from("players")
    .select("role, auction_status, fee_status, registration_status, created_at")
    .limit(5000);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const list = players ?? [];
  const byRole = (r: string) => list.filter((p) => p.role === r).length;

  const { data: settings } = await admin.from("settings").select("key, value");

  return NextResponse.json({
    total: list.length,
    batsmen: byRole("Batsman"),
    bowlers: byRole("Bowler"),
    allRounders: byRole("All Rounder"),
    wicketKeepers: byRole("Wicket Keeper"),
    sold: list.filter((p) => p.auction_status === "SOLD").length,
    unsold: list.filter((p) => p.auction_status === "UNSOLD").length,
    available: list.filter((p) => p.auction_status === "AVAILABLE").length,
    feesPaid: list.filter((p) => p.fee_status === "PAID").length,
    feesPending: list.filter((p) => p.fee_status === "PENDING").length,
    registrationOpen: settings?.find((s) => s.key === "registration_open")?.value === true,
    recent: list
      .slice()
      .sort((a, b) => (a.created_at < b.created_at ? 1 : -1))
      .slice(0, 8),
  });
}
