import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { loginSchema } from "@/lib/posts/validation";

export async function POST(request: Request) {
  const session = await getSession();
  const body = await request.json().catch(() => ({}));
  const parsed = loginSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "INVALID_BODY" }, { status: 400 });
  }

  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminPassword) {
    return NextResponse.json(
      { error: "ADMIN_PASSWORD_NOT_CONFIGURED" },
      { status: 500 },
    );
  }

  if (parsed.data.password !== adminPassword) {
    await session.destroy();
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }

  session.isAdmin = true;
  await session.save();

  return NextResponse.json({ ok: true });
}
