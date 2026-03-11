"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { getRoleHome, getSession } from "@/lib/auth";

export default function DashboardIndexPage() {
  const router = useRouter();

  useEffect(() => {
    const session = getSession();
    if (!session) {
      router.replace("/login");
      return;
    }
    router.replace(getRoleHome(session.user.role));
  }, [router]);

  return null;
}
