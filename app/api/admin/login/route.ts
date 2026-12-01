import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getAdminClient } from "@/lib/supabase";
import { getSession } from "@/lib/session";
import { rateLimit, getClientIp } from "@/lib/rate-limit";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    // Brute-force protection: 8 attempts / 15 min / IP
    if (!rateLimit(`login:${ip}`, 8, 15 * 60 * 1000)) {
      return NextResponse.json(
        { error: "Too many login attempts. Try again in 15 minutes." },
        { status: 429 }
      );
    }

    const { username, password } = await req.json();
    if (typeof username !== "string" || typeof password !== "string" || !username || !password) {
      return NextResponse.json({ error: "Username and password are required." }, { status: 400 });
    }

    const admin = getAdminClient();
    if (!admin) {
      return NextResponse.json({ error: "Server is not configured." }, { status: 503 });
    }

  const { data: user, error: lookupError } = await admin
  .from("admin_users")
  .select("id, username, password_hash")
  .eq("username", username.trim())
  .maybeSingle();

if (lookupError) {
  console.error("Admin lookup failed:", lookupError);
  return NextResponse.json(
    { error: "Database lookup failed. Check server terminal." },
    { status: 500 }
  );
}

    // Constant-ish response: don't reveal whether the user exists
    if (!user || !bcrypt.compareSync(password, user.password_hash)) {
      return NextResponse.json({ error: "Invalid username or password." }, { status: 401 });
    }

    const session = await getSession();
    session.admin = { id: user.id, username: user.username };
    await session.save();

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json({ error: "Unexpected server error." }, { status: 500 });
  }
}

export async function DELETE() {
  const session = await getSession();
  session.destroy();
  return NextResponse.json({ ok: true });
}
