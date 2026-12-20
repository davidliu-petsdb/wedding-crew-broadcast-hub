"use client";

import { useMemo, useState } from "react";
import { formatHongKongTime } from "@/lib/format";
import { ANNOUNCEMENT_TAGS, tagTone } from "@/lib/tags";

export type FeedAck = {
  email: string;
  name: string;
  createdAt: string;
};

export type FeedAnnouncement = {
  id: string;
  title: string;
  body: string;
  tag: string;
  pinned: boolean;
  authorName: string;
  createdAt: string;
  ackCount: number;
  acknowledged: boolean;
  acks?: FeedAck[];
};

type ComposerState = {
  id?: string;
  title: string;
  body: string;
  tag: string;
  pinned: boolean;
  sendPush: boolean;
};

const emptyComposer: ComposerState = {
  title: "",
  body: "",
  tag: "溫馨提醒",
  pinned: false,
  sendPush: true,
};

export function AnnouncementFeed({
  initialItems,
  isAdmin,
}: {
  initialItems: FeedAnnouncement[];
  isAdmin: boolean;
}) {
  const [items, setItems] = useState(initialItems);
  const [composerOpen, setComposerOpen] = useState(false);
  const [composer, setComposer] = useState<ComposerState>(emptyComposer);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expandedAck, setExpandedAck] = useState<string | null>(null);

  const pinned = useMemo(() => items.filter((item) => item.pinned), [items]);
  const rest = useMemo(() => items.filter((item) => !item.pinned), [items]);

  async function refresh() {
    const response = await fetch("/api/announcements", { cache: "no-store" });
    if (!response.ok) return;
    const data = (await response.json()) as { announcements: FeedAnnouncement[] };
    setItems(data.announcements);
  }

  async function acknowledge(id: string) {
    setBusyId(id);
    try {
      const response = await fetch(`/api/announcements/${id}/ack`, { method: "POST" });
      if (!response.ok) throw new Error("ack failed");
      const data = (await response.json()) as { ackCount: number };
      setItems((current) =>
        current.map((item) =>
          item.id === id
            ? { ...item, acknowledged: true, ackCount: data.ackCount }
            : item,
        ),
      );
    } finally {
      setBusyId(null);
    }
  }

  async function togglePin(item: FeedAnnouncement) {
    setBusyId(item.id);
    try {
      await fetch(`/api/announcements/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pinned: !item.pinned }),
      });
      await refresh();
    } finally {
      setBusyId(null);
    }
  }

  async function remove(id: string) {
    if (!window.confirm("確定刪除呢則消息？")) return;
    setBusyId(id);
    try {
      await fetch(`/api/announcements/${id}`, { method: "DELETE" });
      setItems((current) => current.filter((item) => item.id !== id));
    } finally {
      setBusyId(null);
    }
  }

  function openCreate() {
    setComposer(emptyComposer);
    setError(null);
    setComposerOpen(true);
  }

  function openEdit(item: FeedAnnouncement) {
    setComposer({
      id: item.id,
      title: item.title,
      body: item.body,
      tag: item.tag,
      pinned: item.pinned,
      sendPush: false,
    });
    setError(null);
    setComposerOpen(true);
  }

  async function saveComposer() {
    setSaving(true);
    setError(null);
    try {
      const payload = {
        title: composer.title,
        body: composer.body,
        tag: composer.tag,
        pinned: composer.pinned,
        sendPush: composer.sendPush,
      };
      const response = await fetch(
        composer.id ? `/api/announcements/${composer.id}` : "/api/announcements",
        {
          method: composer.id ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      if (!response.ok) {
        setError(
          response.status === 400
            ? "儲存唔到，請檢查標題同內容。"
            : "儲存唔到，請稍後再試。",
        );
        return;
      }
      setComposerOpen(false);
      await refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="relative flex-1 px-4 pb-28">
      {pinned.length > 0 ? (
        <section className="mb-5">
          <p className="mb-2 px-1 text-xs tracking-[0.2em] text-gold">置頂消息</p>
          <div className="space-y-3">
            {pinned.map((item) => (
              <AnnouncementCard
                key={item.id}
                item={item}
                isAdmin={isAdmin}
                busy={busyId === item.id}
                expanded={expandedAck === item.id}
                onAck={() => acknowledge(item.id)}
                onPin={() => togglePin(item)}
                onEdit={() => openEdit(item)}
                onDelete={() => remove(item.id)}
                onToggleAcks={() =>
                  setExpandedAck((current) => (current === item.id ? null : item.id))
                }
              />
            ))}
          </div>
        </section>
      ) : null}

      <section className="space-y-3">
        {rest.length === 0 && pinned.length === 0 ? (
          <div className="glass-card rounded-3xl px-5 py-10 text-center">
            <p className="font-heading text-2xl">暫時未有消息</p>
            <p className="mt-2 text-sm text-taupe">有更新會喺呢度第一時間通知大家。</p>
          </div>
        ) : (
          rest.map((item) => (
            <AnnouncementCard
              key={item.id}
              item={item}
              isAdmin={isAdmin}
              busy={busyId === item.id}
              expanded={expandedAck === item.id}
              onAck={() => acknowledge(item.id)}
              onPin={() => togglePin(item)}
              onEdit={() => openEdit(item)}
              onDelete={() => remove(item.id)}
              onToggleAcks={() =>
                setExpandedAck((current) => (current === item.id ? null : item.id))
              }
            />
          ))
        )}
      </section>

      {isAdmin ? (
        <button
          type="button"
          onClick={openCreate}
          className="fixed right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-charcoal text-2xl text-pearl shadow-lg"
          style={{ bottom: "calc(5.5rem + env(safe-area-inset-bottom))" }}
          aria-label="新增消息"
        >
          +
        </button>
      ) : null}

      {composerOpen ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-[rgba(44,39,39,0.28)] p-0 sm:items-center sm:p-6">
          <div className="sheet-enter glass-card max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl px-5 pb-[max(2rem,env(safe-area-inset-bottom))] pt-5 sm:rounded-3xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-heading text-2xl">
                {composer.id ? "編輯消息" : "發佈新消息"}
              </h2>
              <button type="button" className="text-taupe" onClick={() => setComposerOpen(false)}>
                關閉
              </button>
            </div>
            <label className="mb-3 block text-sm">
              標題
              <input
                value={composer.title}
                onChange={(event) =>
                  setComposer((current) => ({ ...current, title: event.target.value }))
                }
                className="mt-1 w-full rounded-2xl border border-[rgba(200,169,126,0.4)] bg-pearl px-3 py-3 outline-none"
                maxLength={80}
              />
            </label>
            <label className="mb-3 block text-sm">
              內容
              <textarea
                value={composer.body}
                onChange={(event) =>
                  setComposer((current) => ({ ...current, body: event.target.value }))
                }
                className="mt-1 min-h-32 w-full rounded-2xl border border-[rgba(200,169,126,0.4)] bg-pearl px-3 py-3 outline-none"
                maxLength={2000}
              />
            </label>
            <label className="mb-3 block text-sm">
              標籤
              <select
                value={composer.tag}
                onChange={(event) =>
                  setComposer((current) => ({ ...current, tag: event.target.value }))
                }
                className="mt-1 w-full rounded-2xl border border-[rgba(200,169,126,0.4)] bg-pearl px-3 py-3 outline-none"
              >
                {ANNOUNCEMENT_TAGS.map((tag) => (
                  <option key={tag} value={tag}>
                    {tag}
                  </option>
                ))}
              </select>
            </label>
            <label className="mb-3 flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={composer.pinned}
                onChange={(event) =>
                  setComposer((current) => ({ ...current, pinned: event.target.checked }))
                }
              />
              置頂呢則消息
            </label>
            {!composer.id ? (
              <label className="mb-4 flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={composer.sendPush}
                  onChange={(event) =>
                    setComposer((current) => ({
                      ...current,
                      sendPush: event.target.checked,
                    }))
                  }
                />
                同時發送手機推送通知
              </label>
            ) : null}
            {error ? <p className="mb-3 text-sm text-[#8a3d45]">{error}</p> : null}
            <button
              type="button"
              disabled={saving}
              onClick={saveComposer}
              className="w-full rounded-full bg-charcoal py-3 text-pearl disabled:opacity-60"
            >
              {saving ? "儲存中…" : composer.id ? "儲存修改" : "發佈"}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function AnnouncementCard({
  item,
  isAdmin,
  busy,
  expanded,
  onAck,
  onPin,
  onEdit,
  onDelete,
  onToggleAcks,
}: {
  item: FeedAnnouncement;
  isAdmin: boolean;
  busy: boolean;
  expanded: boolean;
  onAck: () => void;
  onPin: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onToggleAcks: () => void;
}) {
  return (
    <article
      className={`fade-in rounded-3xl bg-card px-4 py-4 ${
        item.pinned ? "gold-card" : "glass-card"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <span className={`rounded-full border px-2.5 py-1 text-[11px] ${tagTone(item.tag)}`}>
          {item.tag}
        </span>
        <time className="text-xs text-taupe">{formatHongKongTime(item.createdAt)}</time>
      </div>
      <h2 className="font-heading mt-3 text-[1.45rem] leading-tight">{item.title}</h2>
      <p className="mt-2 whitespace-pre-wrap text-[15px] leading-7 text-charcoal">{item.body}</p>
      <div className="mt-4 flex items-center justify-between gap-3 text-sm">
        <p className="text-taupe">
          {item.authorName} · 收到 {item.ackCount}
        </p>
        <button
          type="button"
          disabled={busy || item.acknowledged}
          onClick={onAck}
          className={`rounded-full px-4 py-2 text-sm ${
            item.acknowledged
              ? "bg-blush text-taupe"
              : "bg-charcoal text-pearl"
          }`}
        >
          {item.acknowledged ? "已讀" : "收到"}
        </button>
      </div>
      {isAdmin ? (
        <div className="mt-3 flex flex-wrap gap-2 text-xs">
          <button type="button" className="rounded-full border border-gold px-3 py-1" onClick={onPin}>
            {item.pinned ? "取消置頂" : "置頂"}
          </button>
          <button type="button" className="rounded-full border border-gold px-3 py-1" onClick={onEdit}>
            編輯
          </button>
          <button type="button" className="rounded-full border border-rose px-3 py-1" onClick={onDelete}>
            刪除
          </button>
          <button type="button" className="rounded-full border border-[rgba(200,169,126,0.4)] px-3 py-1" onClick={onToggleAcks}>
            邊個收到
          </button>
        </div>
      ) : null}
      {isAdmin && expanded ? (
        <ul className="mt-3 space-y-1 rounded-2xl bg-ivory px-3 py-3 text-sm text-taupe">
          {(item.acks ?? []).length === 0 ? (
            <li>暫時未有人撳收到。</li>
          ) : (
            item.acks?.map((ack) => (
              <li key={ack.email}>
                {ack.name} · {formatHongKongTime(ack.createdAt)}
              </li>
            ))
          )}
        </ul>
      ) : null}
    </article>
  );
}
