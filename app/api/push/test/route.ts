import { sendPushToEmail } from "@/lib/push";
import { jsonError, requireAllowedSession } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function POST() {
  try {
    const session = await requireAllowedSession();
    const result = await sendPushToEmail(session.email, {
      title: "婚禮兄弟姊妹通知測試",
      body: "如果你見到呢則通知，即係手機推送已經開通。",
      url: "/notifications",
      tag: "wedding-crew-test",
    });
    return Response.json(result);
  } catch (error) {
    if (error instanceof Error && error.message.includes("VAPID")) {
      return Response.json({ error: "VAPID_NOT_CONFIGURED" }, { status: 503 });
    }
    return jsonError(error);
  }
}
