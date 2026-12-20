import { prisma } from "@/lib/prisma";
import { isAnnouncementTag } from "@/lib/tags";

export type AnnouncementInput = {
  title: string;
  body: string;
  tag: string;
  pinned?: boolean;
};

export function parseAnnouncementInput(input: unknown): AnnouncementInput {
  if (!input || typeof input !== "object") {
    throw new Error("INVALID_BODY");
  }
  const data = input as Record<string, unknown>;
  const title = String(data.title ?? "").trim();
  const body = String(data.body ?? "").trim();
  const tag = String(data.tag ?? "").trim();
  const pinned = Boolean(data.pinned);

  if (!title || title.length > 80) throw new Error("INVALID_TITLE");
  if (!body || body.length > 2000) throw new Error("INVALID_BODY");
  if (!isAnnouncementTag(tag)) throw new Error("INVALID_TAG");

  return { title, body, tag, pinned };
}

export async function listAnnouncements(viewerEmail: string, isAdmin: boolean) {
  const announcements = await prisma.announcement.findMany({
    orderBy: [{ pinned: "desc" }, { createdAt: "desc" }],
    include: {
      acks: {
        orderBy: { createdAt: "asc" },
      },
    },
  });

  return announcements.map((item) => ({
    id: item.id,
    title: item.title,
    body: item.body,
    tag: item.tag,
    pinned: item.pinned,
    authorEmail: item.authorEmail,
    authorName: item.authorName,
    createdAt: item.createdAt.toISOString(),
    updatedAt: item.updatedAt.toISOString(),
    ackCount: item.acks.length,
    acknowledged: item.acks.some((ack) => ack.email === viewerEmail),
    acks: isAdmin
      ? item.acks.map((ack) => ({
          email: ack.email,
          name: ack.name,
          createdAt: ack.createdAt.toISOString(),
        }))
      : undefined,
  }));
}
