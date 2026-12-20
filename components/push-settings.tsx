"use client";

import { useEffect, useState } from "react";

function permissionLabel(permission: NotificationPermission | "unsupported") {
  switch (permission) {
    case "granted":
      return "已允許";
    case "denied":
      return "已拒絕";
    case "unsupported":
      return "未支援";
    default:
      return "未決定";
  }
}

function urlBase64ToUint8Array(base64String: string) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = window.atob(base64);
  const output = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i += 1) output[i] = raw.charCodeAt(i);
  return output;
}

export function PushSettings() {
  const [supported, setSupported] = useState(true);
  const [subscribed, setSubscribed] = useState(false);
  const [permission, setPermission] = useState<NotificationPermission | "unsupported">(
    "default",
  );
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const ok =
      "serviceWorker" in navigator &&
      "PushManager" in window &&
      "Notification" in window;
    if (!ok) {
      queueMicrotask(() => {
        setSupported(false);
        setPermission("unsupported");
      });
      return;
    }
    queueMicrotask(() => setPermission(Notification.permission));
    fetch("/api/push/subscribe")
      .then((response) => response.json())
      .then((data: { subscribed?: boolean }) => setSubscribed(Boolean(data.subscribed)))
      .catch(() => undefined);
  }, []);

  async function enablePush() {
    setBusy(true);
    setMessage(null);
    try {
      const status = await fetch("/api/push/subscribe").then((response) => response.json());
      const publicKey = status.publicKey as string | null;
      if (!publicKey) {
        setMessage("伺服器未設定 VAPID 金鑰，請聯絡管理員。");
        return;
      }
      const permissionResult = await Notification.requestPermission();
      setPermission(permissionResult);
      if (permissionResult !== "granted") {
        setMessage("未獲通知權限，請喺系統設定允許通知。");
        return;
      }
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(publicKey),
      });
      const response = await fetch("/api/push/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(subscription.toJSON()),
      });
      if (!response.ok) throw new Error("subscribe failed");
      setSubscribed(true);
      setMessage("已開通手機推送。");
    } catch (error) {
      console.error(error);
      setMessage("開通失敗。如果用緊 iPhone，請先加入主畫面再開。");
    } finally {
      setBusy(false);
    }
  }

  async function disablePush() {
    setBusy(true);
    setMessage(null);
    try {
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.getSubscription();
      if (subscription) {
        await fetch("/api/push/unsubscribe", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ endpoint: subscription.endpoint }),
        });
        await subscription.unsubscribe();
      } else {
        await fetch("/api/push/unsubscribe", { method: "POST" });
      }
      setSubscribed(false);
      setMessage("已關閉呢部機嘅推送。");
    } catch (error) {
      console.error(error);
      setMessage("關閉失敗，請再試一次。");
    } finally {
      setBusy(false);
    }
  }

  async function sendTest() {
    setBusy(true);
    setMessage(null);
    try {
      const response = await fetch("/api/push/test", { method: "POST" });
      const data = (await response.json()) as { sent?: number; error?: string };
      if (!response.ok) {
        setMessage(data.error === "VAPID_NOT_CONFIGURED" ? "未設定 VAPID 金鑰。" : "測試通知發送失敗。");
        return;
      }
      setMessage(
        data.sent
          ? "測試通知已送出，請留意手機通知列。"
          : "呢部機未有有效訂閱，請先開通通知。",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="glass-card rounded-3xl px-5 py-5">
      <h2 className="font-heading text-2xl">手機推送</h2>
      <p className="mt-2 text-sm leading-6 text-taupe">
        開通之後，有新消息就會彈出通知。iPhone 請先加入主畫面，再由主畫面圖示打開。
      </p>
      <dl className="mt-4 space-y-2 text-sm">
        <div className="flex justify-between">
          <dt className="text-taupe">瀏覽器支援</dt>
          <dd>{supported ? "支援" : "未支援"}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-taupe">通知權限</dt>
          <dd>{permissionLabel(permission)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-taupe">訂閱狀態</dt>
          <dd>{subscribed ? "已開通" : "未開通"}</dd>
        </div>
      </dl>
      <div className="mt-5 grid gap-2">
        {subscribed ? (
          <button
            type="button"
            disabled={busy}
            onClick={disablePush}
            className="rounded-full border border-gold py-3"
          >
            關閉推送
          </button>
        ) : (
          <button
            type="button"
            disabled={busy || !supported}
            onClick={enablePush}
            className="rounded-full bg-charcoal py-3 text-pearl disabled:opacity-60"
          >
            一鍵開通通知
          </button>
        )}
        <button
          type="button"
          disabled={busy}
          onClick={sendTest}
          className="rounded-full border border-[rgba(200,169,126,0.5)] py-3"
        >
          發送測試通知
        </button>
      </div>
      {message ? <p className="mt-3 text-sm text-taupe">{message}</p> : null}
    </div>
  );
}
