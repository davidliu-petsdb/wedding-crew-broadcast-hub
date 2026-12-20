import { sendNotification, setVapidDetails } from "web-push";
import { prisma } from "@/lib/prisma";

export type PushPayload = {
  title: string;
  body: string;
  url?: string;
  tag?: string;
};

function vapidConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY &&
      process.env.VAPID_PRIVATE_KEY &&
      process.env.VAPID_SUBJECT,
  );
}

function configureVapid() {
  if (!vapidConfigured()) {
    throw new Error("VAPID keys are not configured");
  }
  setVapidDetails(
    process.env.VAPID_SUBJECT!,
    process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!,
    process.env.VAPID_PRIVATE_KEY!,
  );
}

export async function sendPushToAll(payload: PushPayload): Promise<{
  sent: number;
  removed: number;
}> {
  if (!vapidConfigured()) {
    return { sent: 0, removed: 0 };
  }
  configureVapid();

  const subscriptions = await prisma.pushSubscription.findMany();
  let sent = 0;
  let removed = 0;
  const body = JSON.stringify({
    title: payload.title,
    body: payload.body,
    url: payload.url ?? "/",
    tag: payload.tag ?? "wedding-crew",
  });

  await Promise.all(
    subscriptions.map(async (subscription) => {
      try {
        await sendNotification(
          {
            endpoint: subscription.endpoint,
            keys: {
              p256dh: subscription.p256dh,
              auth: subscription.auth,
            },
          },
          body,
        );
        sent += 1;
      } catch (error) {
        const statusCode =
          typeof error === "object" && error && "statusCode" in error
            ? Number((error as { statusCode?: number }).statusCode)
            : 0;
        if (statusCode === 404 || statusCode === 410) {
          await prisma.pushSubscription.delete({
            where: { id: subscription.id },
          });
          removed += 1;
        } else {
          console.error("Push send failed", error);
        }
      }
    }),
  );

  return { sent, removed };
}

export async function sendPushToEmail(
  email: string,
  payload: PushPayload,
): Promise<{ sent: number; removed: number }> {
  if (!vapidConfigured()) {
    throw new Error("VAPID keys are not configured");
  }
  configureVapid();

  const subscriptions = await prisma.pushSubscription.findMany({
    where: { email },
  });
  let sent = 0;
  let removed = 0;
  const body = JSON.stringify({
    title: payload.title,
    body: payload.body,
    url: payload.url ?? "/",
    tag: payload.tag ?? "wedding-crew-test",
  });

  for (const subscription of subscriptions) {
    try {
      await sendNotification(
        {
          endpoint: subscription.endpoint,
          keys: {
            p256dh: subscription.p256dh,
            auth: subscription.auth,
          },
        },
        body,
      );
      sent += 1;
    } catch (error) {
      const statusCode =
        typeof error === "object" && error && "statusCode" in error
          ? Number((error as { statusCode?: number }).statusCode)
          : 0;
      if (statusCode === 404 || statusCode === 410) {
        await prisma.pushSubscription.delete({
          where: { id: subscription.id },
        });
        removed += 1;
      } else {
        throw error;
      }
    }
  }

  return { sent, removed };
}

export function getPublicVapidKey(): string | null {
  return process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? null;
}
