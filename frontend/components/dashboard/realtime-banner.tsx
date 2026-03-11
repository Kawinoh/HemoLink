"use client";

import { useEffect, useState } from "react";
import { getSocket } from "@/lib/socket";

export function RealtimeBanner() {
  const [message, setMessage] = useState<string>("Live updates connected.");

  useEffect(() => {
    const socket = getSocket();

    const set = (value: string) => setMessage(value);
    socket.on("system.connected", () => set("Realtime gateway connected."));
    socket.on("alert.created", () => set("New emergency alert posted."));
    socket.on("blood_stock.updated", () => set("Blood stock was updated."));
    socket.on("request.status_changed", () => set("A request status changed."));
    socket.on("blood_unit.expiring", () => set("Expiry warning: blood units are near expiry."));

    return () => {
      socket.off("system.connected");
      socket.off("alert.created");
      socket.off("blood_stock.updated");
      socket.off("request.status_changed");
      socket.off("blood_unit.expiring");
    };
  }, []);

  return (
    <div className="rounded-2xl border border-amber-200 bg-amber-50/90 px-4 py-3 text-sm font-medium text-amber-800 shadow-sm">
      {message}
    </div>
  );
}
