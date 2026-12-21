import { redirect } from "next/navigation";
import { AppHeader } from "@/components/app-header";
import { BottomNav } from "@/components/bottom-nav";
import { IosInstallBanner } from "@/components/ios-install-banner";
import { PushSettings } from "@/components/push-settings";
import { getAppSession } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function NotificationsPage() {
  const session = await getAppSession();
  if (!session) redirect("/login");
  if (session.role === "blocked") redirect("/unauthorized");

  return (
    <div className="app-shell mx-auto w-full max-w-lg">
      <AppHeader title="通知設定" subtitle="一撳開通，重要消息唔會漏。" />
      <IosInstallBanner />
      <div className="flex-1 px-4 pb-8">
        <PushSettings />
      </div>
      <BottomNav />
    </div>
  );
}
