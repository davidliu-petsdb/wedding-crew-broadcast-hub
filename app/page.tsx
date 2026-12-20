import { redirect } from "next/navigation";
import { AnnouncementFeed } from "@/components/announcement-feed";
import { AppHeader } from "@/components/app-header";
import { BottomNav } from "@/components/bottom-nav";
import { IosInstallBanner } from "@/components/ios-install-banner";
import { listAnnouncements } from "@/lib/announcements";
import { getAppSession, upsertUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const session = await getAppSession();
  if (!session) redirect("/login");
  if (session.role === "blocked") redirect("/unauthorized");

  await upsertUser(session);
  const announcements = await listAnnouncements(
    session.email,
    session.role === "admin",
  );

  return (
    <div className="app-shell mx-auto w-full max-w-lg">
      <AppHeader
        title="訊息發報中心"
        subtitle={`${session.displayName}，今日有咩要跟進？`}
      />
      <IosInstallBanner />
      <AnnouncementFeed
        initialItems={announcements}
        isAdmin={session.role === "admin"}
      />
      <BottomNav />
    </div>
  );
}
