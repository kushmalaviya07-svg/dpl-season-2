import { NextResponse } from "next/server";
import { getAdminClient, isSupabaseConfigured } from "@/lib/supabase";
import { requireAdmin } from "@/lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET /api/admin/players — list with search, filter, sort (admin only) */
export async function GET(req: Request) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const admin = getAdminClient();
  if (!admin) return NextResponse.json({ error: "Server not configured." }, { status: 503 });

  const url = new URL(req.url);
  const search = url.searchParams.get("search")?.trim() ?? "";
  const role = url.searchParams.get("role") ?? "";
  const auctionStatus = url.searchParams.get("auctionStatus") ?? "";
  const minAge = url.searchParams.get("minAge");
  const maxAge = url.searchParams.get("maxAge");
  const sort = url.searchParams.get("sort") ?? "newest";

  let query = admin.from("players").select("*", { count: "exact" });

  if (search) {
    const isRegId = /^DPL2-\d+$/i.test(search) || /^\d+$/.test(search);
    if (isRegId) {
      query = query.or(
        `registration_id.ilike.%${search}%,first_name.ilike.%${search}%,last_name.ilike.%${search}%`
      );
    } else {
      query = query.or(
        `first_name.ilike.%${search}%,last_name.ilike.%${search}%`
      );
    }
  }
  if (role && role !== "ALL") query = query.eq("role", role);
  if (auctionStatus && auctionStatus !== "ALL") query = query.eq("auction_status", auctionStatus);
  if (minAge) query = query.gte("age", parseInt(minAge, 10));
  if (maxAge) query = query.lte("age", parseInt(maxAge, 10));

  query =
    sort === "oldest"
      ? query.order("created_at", { ascending: true })
      : sort === "name"
        ? query.order("first_name", { ascending: true })
        : query.order("created_at", { ascending: false });

  const { data, error, count } = await query.limit(2000);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ players: data ?? [], total: count ?? 0 });
}
