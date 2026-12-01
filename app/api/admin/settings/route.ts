import { NextResponse } from "next/server";
import { getAdminClient } from "@/lib/supabase";
import { requireAdmin } from "@/lib/session";

export const runtime = "nodejs";

/** Toggle registration open/closed (admin only) */
export async function PATCH(req: Request) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const admin = getAdminClient();
  if (!admin) return NextResponse.json({ error: "Server not configured." }, { status: 503 });

  const { registrationOpen } = await req.json();
  if (typeof registrationOpen !== "boolean") {
    return NextResponse.json({ error: "registrationOpen must be true/false." }, { status: 400 });
  }

  const { error } = await admin
    .from("settings")
    .upsert({ key: "registration_open", value: registrationOpen, updated_at: new Date().toISOString() });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true, registrationOpen });
}
