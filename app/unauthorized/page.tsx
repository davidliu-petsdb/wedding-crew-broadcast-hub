import { SignOutButton } from "@/components/sign-out-button";

export default function UnauthorizedPage() {
  return (
    <main className="app-shell mx-auto flex w-full max-w-lg items-center px-5 py-10">
      <div className="glass-card fade-in w-full rounded-[2rem] px-6 py-10 text-center">
        <p className="text-[11px] tracking-[0.28em] text-gold">PRIVATE</p>
        <h1 className="font-heading mt-4 text-3xl leading-snug">
          私人婚禮專屬空間 — 此帳號未獲授權
        </h1>
        <p className="mt-4 text-sm leading-7 text-taupe">
          如果你係兄弟姊妹，請聯絡新郎新娘，確認 Google 帳號已加入名單。
        </p>
        <div className="mt-8">
          <SignOutButton label="登出並轉用其他帳號" />
        </div>
      </div>
    </main>
  );
}
