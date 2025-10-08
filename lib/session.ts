import { cookies } from "next/headers";
import { getIronSession, type SessionOptions } from "iron-session";

export interface AdminSession {
  isAdmin?: boolean;
}

const sessionPassword = process.env.SESSION_PASSWORD;

if (!sessionPassword) {
  console.warn(
    "SESSION_PASSWORD is not set. Admin authentication will fail until it is configured.",
  );
}

const sessionOptions: SessionOptions = {
  password: sessionPassword ?? "insecure-development-password",
  cookieName: "free-bbs/admin-session",
  cookieOptions: {
    secure: process.env.NODE_ENV === "production",
    httpOnly: true,
    sameSite: "lax",
  },
};

export const getSession = () =>
  getIronSession<AdminSession>(cookies(), sessionOptions);

export const requireAdminSession = async () => {
  const session = await getSession();
  if (!session.isAdmin) {
    throw new Error("UNAUTHORIZED");
  }
  return session;
};
