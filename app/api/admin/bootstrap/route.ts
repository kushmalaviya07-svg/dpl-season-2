import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getAdminClient, isSupabaseConfigured } from "@/lib/supabase";

export const runtime = "nodejs";
export const maxDuration = 60;

/**
 * Creates the FIRST admin account only. If an admin already exists,
 * this endpoint refuses to run. Protects against misconfigured setups.
 */
export async function POST(req: Request) {
  try {
    if (!isSupabaseConfigured()) {
      return NextResponse.json({ error: "Server is not configured." }, { status: 503 });
    }
    const admin = getAdminClient()!;

    const { data: existing } = await admin
      .from("admin_users")
      .select("id")
      .limit(1);

    if (existing && existing.length > 0) {
      return NextResponse.json(
        { error: "An admin account already exists. Use the login page." },
        { status: 409 }
      );
    }

    const { username, password } = await req.json();
    if (typeof username !== "string" || username.trim().length < 4) {
      return NextResponse.json({ error: "Username must be at least 4 characters." }, { status: 400 });
    }
    if (typeof password !== "string" || password.length < 8) {
      return NextResponse.json({ error: "Password must be at least 8 characters." }, { status: 400 });
    }

    const hash = bcrypt.hashSync(password, 10);
    const { error } = await admin
      .from("admin_users")
      .insert({ username: username.trim(), password_hash: hash });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Bootstrap error:", err);
    return NextResponse.json({ error: "Unexpected server error." }, { status: 500 });
  }
}
