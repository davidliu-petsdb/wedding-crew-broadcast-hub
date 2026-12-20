import { prisma } from "@/lib/prisma";
import { jsonError, requireAllowedSession } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const session = await requireAllowedSession();
    const body = (await request.json().catch(() => ({}))) as {
      endpoint?: string;
    };

    if (body.endpoint) {
      await prisma.pushSubscription.deleteMany({
        where: { email: session.email, endpoint: body.endpoint },
      });
    } else {
      await prisma.pushSubscription.deleteMany({
        where: { email: session.email },
      });
    }

    return Response.json({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}
