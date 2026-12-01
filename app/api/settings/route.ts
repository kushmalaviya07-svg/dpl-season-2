import { NextResponse } from "next/server";
import { getPublicClient } from "@/lib/supabase";

export const dynamic = "force-dynamic";

/** Public endpoint: is registration open? (read via anon key + RLS policy) */
export async function GET() {
  const client = getPublicClient();
  if (!client) return NextResponse.json({ registrationOpen: false, configured: false });

  const { data, error } = await client
    .from("settings")
    .select("value")
    .eq("key", "registration_open")
    .single();

  return NextResponse.json({
    registrationOpen: !error && data?.value === true,
    configured: true,
  });
}
