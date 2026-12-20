import { prisma } from "@/lib/prisma";
import { jsonError, requireAllowedSession } from "@/lib/session";

export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(_request: Request, context: RouteContext) {
  try {
    const session = await requireAllowedSession();
    const { id } = await context.params;
    const announcement = await prisma.announcement.findUnique({
      where: { id },
    });
    if (!announcement) {
      return Response.json({ error: "NOT_FOUND" }, { status: 404 });
    }

    const ack = await prisma.acknowledgement.upsert({
      where: {
        announcementId_email: {
          announcementId: id,
          email: session.email,
        },
      },
      update: { name: session.displayName },
      create: {
        announcementId: id,
        email: session.email,
        name: session.displayName,
      },
    });

    const ackCount = await prisma.acknowledgement.count({
      where: { announcementId: id },
    });

    return Response.json({ ack, ackCount, acknowledged: true });
  } catch (error) {
    return jsonError(error);
  }
}
