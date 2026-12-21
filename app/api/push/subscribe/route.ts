import { prisma } from "@/lib/prisma";
import { jsonError, requireAllowedSession } from "@/lib/session";

export const dynamic = "force-dynamic";

type SubscriptionBody = {
  endpoint?: string;
  keys?: { p256dh?: string; auth?: string };
};

export async function POST(request: Request) {
  try {
    const session = await requireAllowedSession();
    const body = (await request.json()) as SubscriptionBody;
    const endpoint = body.endpoint?.trim();
    const p256dh = body.keys?.p256dh?.trim();
    const auth = body.keys?.auth?.trim();

    if (!endpoint || !p256dh || !auth) {
      return Response.json({ error: "INVALID_SUBSCRIPTION" }, { status: 400 });
    }

    const subscription = await prisma.pushSubscription.upsert({
      where: { endpoint },
      update: {
        email: session.email,
        p256dh,
        auth,
        userAgent: request.headers.get("user-agent"),
      },
      create: {
        email: session.email,
        endpoint,
        p256dh,
        auth,
        userAgent: request.headers.get("user-agent"),
      },
    });

    return Response.json({ ok: true, id: subscription.id });
  } catch (error) {
    return jsonError(error);
  }
}

export async function GET() {
  try {
    const session = await requireAllowedSession();
    const count = await prisma.pushSubscription.count({
      where: { email: session.email },
    });
    return Response.json({
      subscribed: count > 0,
      publicKey: process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? null,
    });
  } catch (error) {
    return jsonError(error);
  }
}
