"use client";

import { useState, useSyncExternalStore } from "react";

function isIosSafari(): boolean {
  const ua = window.navigator.userAgent;
  const iOS =
    /iPad|iPhone|iPod/.test(ua) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const webkit = /WebKit/.test(ua);
  const criOS = /CriOS/.test(ua);
  const fxIOS = /FxiOS/.test(ua);
  return iOS && webkit && !criOS && !fxIOS;
}

function isStandalone(): boolean {
  const nav = window.navigator as Navigator & { standalone?: boolean };
  return Boolean(nav.standalone) || window.matchMedia("(display-mode: standalone)").matches;
}

function subscribe() {
  return () => undefined;
}

function getIosBannerNeeded() {
  const dismissed = window.localStorage.getItem("ios-install-dismissed") === "1";
  return !dismissed && isIosSafari() && !isStandalone();
}

export function IosInstallBanner() {
  const needed = useSyncExternalStore(subscribe, getIosBannerNeeded, () => false);
  const [dismissed, setDismissed] = useState(false);

  if (!needed || dismissed) return null;

  return (
    <div className="glass-card fade-in mx-4 mt-3 rounded-2xl px-4 py-3 text-sm text-charcoal">
      <p className="font-medium">想喺 iPhone 收到推送？</p>
      <p className="mt-1 leading-6 text-taupe">
        iOS 要先將呢個網頁加入主畫面。請撳 Safari 底部「分享」按鈕，再揀「加入主畫面」，之後由主畫面圖示打開先可以開通知。
      </p>
      <button
        type="button"
        className="mt-3 text-sm font-medium text-[#8a6a3d]"
        onClick={() => {
          window.localStorage.setItem("ios-install-dismissed", "1");
          setDismissed(true);
        }}
      >
        我知道喇
      </button>
    </div>
  );
}
