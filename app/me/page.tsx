import { redirect } from "next/navigation";
import { AppHeader } from "@/components/app-header";
import { BottomNav } from "@/components/bottom-nav";
import { SignOutButton } from "@/components/sign-out-button";
import { getAppSession } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function MePage() {
  const session = await getAppSession();
  if (!session) redirect("/login");
  if (session.role === "blocked") redirect("/unauthorized");

  return (
    <div className="app-shell mx-auto w-full max-w-lg">
      <AppHeader title="我的資料" subtitle="呢度係私人婚禮專屬空間。" />
      <div className="flex-1 px-4 pb-8">
        <div className="glass-card rounded-3xl px-5 py-5">
          <p className="text-xs tracking-[0.2em] text-gold">SIGNED IN</p>
          <h2 className="font-heading mt-2 text-3xl">{session.displayName}</h2>
          <p className="mt-2 text-sm text-taupe">{session.email}</p>
          <p className="mt-4 inline-flex rounded-full bg-blush px-3 py-1 text-sm">
            {session.role === "admin" ? "管理員" : "兄弟姊妹"}
          </p>
        </div>
        <div className="mt-4">
          <SignOutButton />
        </div>
      </div>
      <BottomNav />
    </div>
  );
}
