"use client";

import { useRouter } from "next/navigation";
import { ReactNode, useEffect, useState } from "react";
import { getRoleHome, getSession } from "@/lib/auth";
import { Role } from "@/lib/types";

interface RoleGuardProps {
  allowed: Role[];
  children: ReactNode;
}

export function RoleGuard({ allowed, children }: RoleGuardProps) {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const allowedKey = allowed.join("|");

  useEffect(() => {
    const session = getSession();
    const role = session?.user.role;

    if (!role) {
      router.replace("/login");
      return;
    }

    if (!allowed.includes(role)) {
      router.replace(getRoleHome(role));
      return;
    }

    setReady(true);
  }, [allowed, allowedKey, router]);

  if (!ready) {
    return (
      <div className="rounded-2xl border border-white/25 bg-white/80 p-8 text-slate-700 shadow-glass">
        Validating access...
      </div>
    );
  }

  return <>{children}</>;
}
