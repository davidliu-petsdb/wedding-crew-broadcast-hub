"use client";

import { signOut } from "next-auth/react";

export function SignOutButton({
  label = "登出",
}: {
  label?: string;
}) {
  return (
    <button
      type="button"
      onClick={() => signOut({ callbackUrl: "/login" })}
      className="w-full rounded-full border border-gold py-3 text-charcoal"
    >
      {label}
    </button>
  );
}
