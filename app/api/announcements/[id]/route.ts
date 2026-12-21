import { parseAnnouncementInput } from "@/lib/announcements";
import { prisma } from "@/lib/prisma";
import { jsonError, requireAdminSession } from "@/lib/session";

export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  try {
    await requireAdminSession();
    const { id } = await context.params;
    const payload = (await request.json()) as Record<string, unknown>;

    const existing = await prisma.announcement.findUnique({ where: { id } });
    if (!existing) {
      return Response.json({ error: "NOT_FOUND" }, { status: 404 });
    }

    if (
      Object.keys(payload).length === 1 &&
      typeof payload.pinned === "boolean"
    ) {
      const announcement = await prisma.announcement.update({
        where: { id },
        data: { pinned: payload.pinned },
      });
      return Response.json({ announcement });
    }

    const input = parseAnnouncementInput({
      title: payload.title ?? existing.title,
      body: payload.body ?? existing.body,
      tag: payload.tag ?? existing.tag,
      pinned: payload.pinned ?? existing.pinned,
    });

    const announcement = await prisma.announcement.update({
      where: { id },
      data: {
        title: input.title,
        body: input.body,
        tag: input.tag,
        pinned: Boolean(input.pinned),
      },
    });

    return Response.json({ announcement });
  } catch (error) {
    if (error instanceof Error && error.message.startsWith("INVALID_")) {
      return Response.json({ error: error.message }, { status: 400 });
    }
    return jsonError(error);
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    await requireAdminSession();
    const { id } = await context.params;
    await prisma.announcement.delete({ where: { id } });
    return Response.json({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}
