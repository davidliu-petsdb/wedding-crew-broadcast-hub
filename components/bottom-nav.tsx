"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/", label: "訊息", icon: "✉" },
  { href: "/notifications", label: "通知", icon: "🔔" },
  { href: "/me", label: "我", icon: "♡" },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="safe-bottom sticky bottom-0 z-30 border-t border-[rgba(200,169,126,0.28)] bg-[rgba(253,251,250,0.94)] backdrop-blur-xl">
      <ul className="mx-auto grid max-w-lg grid-cols-3 px-3 pt-2">
        {items.map((item) => {
          const active = pathname === item.href;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                className={`flex flex-col items-center gap-1 rounded-2xl px-3 py-2 text-xs transition ${
                  active ? "bg-blush text-charcoal" : "text-taupe"
                }`}
              >
                <span className="text-base leading-none">{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
