import { auth } from "@/auth";
import { displayNameFor } from "@/lib/display-name";
import { prisma } from "@/lib/prisma";
import { isAllowed, normalizeEmail, resolveRole, type Role } from "@/lib/rbac";

export type AppSession = {
  email: string;
  name: string;
  displayName: string;
  image?: string | null;
  role: Role;
};

export async function getAppSession(): Promise<AppSession | null> {
  const session = await auth();
  const email = normalizeEmail(session?.user?.email);
  if (!email) return null;

  const role = resolveRole(email);
  const name = session?.user?.name?.trim() || email;
  return {
    email,
    name,
    displayName: displayNameFor({ email, name }),
    image: session?.user?.image,
    role,
  };
}

export async function requireAllowedSession(): Promise<AppSession> {
  const session = await getAppSession();
  if (!session) {
    throw new AuthError("UNAUTHENTICATED", 401);
  }
  if (!isAllowed(session.email)) {
    throw new AuthError("FORBIDDEN", 403);
  }
  return session;
}

export async function requireAdminSession(): Promise<AppSession> {
  const session = await requireAllowedSession();
  if (session.role !== "admin") {
    throw new AuthError("FORBIDDEN", 403);
  }
  return session;
}

export async function upsertUser(session: {
  email: string;
  name?: string | null;
  image?: string | null;
}) {
  const email = normalizeEmail(session.email);
  if (!email) return;
  await prisma.user.upsert({
    where: { email },
    update: {
      name: session.name ?? undefined,
      image: session.image ?? undefined,
    },
    create: {
      email,
      name: session.name ?? null,
      image: session.image ?? null,
    },
  });
}

export class AuthError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export function jsonError(error: unknown) {
  if (error instanceof AuthError) {
    return Response.json({ error: error.message }, { status: error.status });
  }
  console.error(error);
  return Response.json({ error: "SERVER_ERROR" }, { status: 500 });
}
