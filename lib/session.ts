import { cookies } from "next/headers";
import { getIronSession, type SessionOptions } from "iron-session";

export interface AdminSession {
  isAdmin?: boolean;
}

const sessionPassword = process.env.SESSION_PASSWORD;

if (!sessionPassword) {
  console.warn(
    "SESSION_PASSWORD is not set. Falling back to a development password; configure a 32+ character value for production.",
  );
} else if (sessionPassword.length < 32) {
  console.warn(
    "SESSION_PASSWORD is shorter than 32 characters. Please use a longer value to satisfy iron-session requirements.",
  );
}

const fallbackPassword =
  "insecure-development-password-1234567890"; // 40 chars for local dev

const sessionOptions: SessionOptions = {
  password: sessionPassword ?? fallbackPassword,
  cookieName: "free-bbs/admin-session",
  cookieOptions: {
    secure: process.env.NODE_ENV === "production",
    httpOnly: true,
    sameSite: "lax",
  },
};

export const getSession = async () => {
  const cookieStore = await cookies();
  return getIronSession<AdminSession>(cookieStore, sessionOptions);
};

export const requireAdminSession = async () => {
  const session = await getSession();
  if (!session.isAdmin) {
    throw new Error("UNAUTHORIZED");
  }
  return session;
};
