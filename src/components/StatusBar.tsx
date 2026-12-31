"use client";

import { useEffect, useState } from "react";
import { getQueue } from "@/lib/offline-store";

export function StatusBar() {
  const [online, setOnline] = useState(true);
  const [pending, setPending] = useState(0);
  const [syncLabel, setSyncLabel] = useState("Idle");

  useEffect(() => {
    const refresh = async () => {
      setOnline(navigator.onLine);
      try {
        const queue = await getQueue();
        setPending(queue.pending.length);
        setSyncLabel(queue.pending.length ? "Waiting to sync" : "Synced");
      } catch {
        setSyncLabel("Local only");
      }
    };
    refresh();
    const on = () => {
      setOnline(true);
      refresh();
    };
    const off = () => {
      setOnline(false);
      refresh();
    };
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    const timer = window.setInterval(refresh, 4000);
    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
      window.clearInterval(timer);
    };
  }, []);

  return (
    <div className="flex items-center gap-2 text-xs font-medium">
      <span
        className={`rounded-full px-2 py-1 ${online ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-900"}`}
      >
        {online ? "Online" : "Offline"}
      </span>
      <span className="rounded-full bg-white/80 px-2 py-1 text-[var(--muted)]">
        {syncLabel}
        {pending ? ` · ${pending} queued` : ""}
      </span>
    </div>
  );
}
