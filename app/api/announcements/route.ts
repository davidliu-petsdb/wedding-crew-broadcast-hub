import { listAnnouncements, parseAnnouncementInput } from "@/lib/announcements";
import { sendPushToAll } from "@/lib/push";
import { prisma } from "@/lib/prisma";
import {
  jsonError,
  requireAdminSession,
  requireAllowedSession,
} from "@/lib/session";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await requireAllowedSession();
    const announcements = await listAnnouncements(
      session.email,
      session.role === "admin",
    );
    return Response.json({ announcements, role: session.role });
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(request: Request) {
  try {
    const session = await requireAdminSession();
    const payload = (await request.json()) as Record<string, unknown>;
    const input = parseAnnouncementInput(payload);
    const sendPush = payload.sendPush !== false;

    const announcement = await prisma.announcement.create({
      data: {
        title: input.title,
        body: input.body,
        tag: input.tag,
        pinned: Boolean(input.pinned),
        authorEmail: session.email,
        authorName: session.displayName,
      },
    });

    let push: { sent: number; removed: number; error?: string } = {
      sent: 0,
      removed: 0,
    };
    if (sendPush) {
      try {
        push = await sendPushToAll({
          title: `${input.tag}｜${input.title}`,
          body: input.body,
          url: "/",
          tag: announcement.id,
        });
      } catch (error) {
        console.error("Announcement saved but push failed", error);
        push = { sent: 0, removed: 0, error: "PUSH_FAILED" };
      }
    }

    return Response.json({ announcement, push }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message.startsWith("INVALID_")) {
      return Response.json({ error: error.message }, { status: 400 });
    }
    return jsonError(error);
  }
}
