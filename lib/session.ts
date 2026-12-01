import { getIronSession, IronSession, SessionOptions } from "iron-session";
import { cookies } from "next/headers";

export type AdminSession = {
  admin?: {
    id: string;
    username: string;
  };
};

export const sessionOptions: SessionOptions = {
  password: process.env.SESSION_SECRET ?? "dpl-season-2-development-secret-change-me-32chars!",
  cookieName: "dpl2_admin_session",
  cookieOptions: {
    secure: process.env.NODE_ENV === "production",
    httpOnly: true,
    sameSite: "lax",
    maxAge: 60 * 60 * 8, // 8 hours
  },
};

export async function getSession(): Promise<IronSession<AdminSession>> {
  // cookies() is sync in Next 14; awaiting keeps compatibility with Next 15
  return getIronSession<AdminSession>(cookies() as unknown as Awaited<ReturnType<typeof cookies>>, sessionOptions);
}

export async function requireAdmin(): Promise<IronSession<AdminSession> | null> {
  const session = await getSession();
  if (!session.admin?.username) return null;
  return session;
}
