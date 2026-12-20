import { redirect } from "next/navigation";
import { signIn } from "@/auth";
import { getAppSession } from "@/lib/session";
import { isDevAuthBypassEnabled } from "@/lib/rbac";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  const session = await getAppSession();
  if (session?.role === "admin" || session?.role === "crew") redirect("/");
  if (session?.role === "blocked") redirect("/unauthorized");

  const bypass = isDevAuthBypassEnabled();

  return (
    <main className="app-shell mx-auto flex w-full max-w-lg items-center px-5 py-10">
      <div className="glass-card fade-in w-full rounded-[2rem] px-6 py-8">
        <p className="text-[11px] tracking-[0.28em] text-gold">PRIVATE WEDDING HUB</p>
        <h1 className="font-heading mt-3 text-4xl leading-tight">兄弟姊妹<br />發報中心</h1>
        <p className="mt-3 text-sm leading-7 text-taupe">
          呢度只招待獲授權嘅婚禮工作人員。請用指定 Google 帳號登入，接收流程更新、集合提示同緊急通知。
        </p>
        <form
          className="mt-8"
          action={async () => {
            "use server";
            await signIn("google", { redirectTo: "/" });
          }}
        >
          <button
            type="submit"
            className="w-full rounded-full bg-charcoal py-3.5 text-pearl"
          >
            用 Google 登入
          </button>
        </form>
        {bypass ? (
          <form
            className="mt-6 space-y-3 rounded-3xl bg-ivory px-4 py-4"
            action={async (formData) => {
              "use server";
              const email = String(formData.get("email") ?? "");
              const name = String(formData.get("name") ?? "");
              await signIn("dev-bypass", {
                email,
                name,
                redirectTo: "/",
              });
            }}
          >
            <p className="text-xs text-taupe">開發後門（只限本機，正式環境會關閉）</p>
            <input
              name="email"
              type="email"
              required
              placeholder="admin@example.com"
              className="w-full rounded-2xl border border-[rgba(200,169,126,0.4)] bg-pearl px-3 py-3"
            />
            <input
              name="name"
              placeholder="David Liu"
              className="w-full rounded-2xl border border-[rgba(200,169,126,0.4)] bg-pearl px-3 py-3"
            />
            <button type="submit" className="w-full rounded-full border border-gold py-3">
              開發登入
            </button>
          </form>
        ) : null}
      </div>
    </main>
  );
}
