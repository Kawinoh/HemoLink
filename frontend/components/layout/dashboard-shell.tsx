"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ReactNode, useMemo } from "react";
import { clearSession, getSession } from "@/lib/auth";
import { Role } from "@/lib/types";
import clsx from "clsx";

interface DashboardShellProps {
  children: ReactNode;
}

interface NavItem {
  label: string;
  href: string;
}

const NAV: Record<Role, NavItem[]> = {
  DONOR: [
    { label: "Overview", href: "/dashboard/donor" },
    { label: "Profile", href: "/dashboard/donor/profile" },
    { label: "Donation History", href: "/dashboard/donor/history" },
    { label: "Alerts", href: "/dashboard/donor/alerts" }
  ],
  HOSPITAL: [
    { label: "Overview", href: "/dashboard/hospital" },
    { label: "Profile", href: "/dashboard/hospital/profile" },
    { label: "Search Blood", href: "/dashboard/hospital/search" },
    { label: "Requests", href: "/dashboard/hospital/requests" },
    { label: "Alerts", href: "/dashboard/hospital/alerts" }
  ],
  ADMIN: [
    { label: "Overview", href: "/dashboard/admin" },
    { label: "Donors", href: "/dashboard/admin/donors" },
    { label: "Stock", href: "/dashboard/admin/stock" },
    { label: "Expiry", href: "/dashboard/admin/expiry" },
    { label: "Requests", href: "/dashboard/admin/requests" },
    { label: "Alerts", href: "/dashboard/admin/alerts" },
    { label: "Reports", href: "/dashboard/admin/reports" },
    { label: "Locations", href: "/dashboard/admin/locations" },
    { label: "Users", href: "/dashboard/admin/users" }
  ]
};

export function DashboardShell({ children }: DashboardShellProps) {
  const router = useRouter();
  const pathname = usePathname();
  const session = getSession();

  const links = useMemo(() => {
    if (!session) return [];
    return NAV[session.user.role] ?? [];
  }, [session]);

  if (!session) {
    return null;
  }

  return (
    <div className="mx-auto flex min-h-[calc(100vh-64px)] w-full max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:px-8">
      <aside className="hidden w-64 shrink-0 rounded-2xl border border-white/30 bg-slate-900/90 p-4 text-slate-100 shadow-glass lg:block">
        <p className="mb-6 text-lg font-bold">{session.user.fullName}</p>
        <nav className="space-y-1">
          {links.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={clsx(
                "block rounded-lg px-3 py-2 text-sm transition",
                pathname === item.href
                  ? "bg-mint text-slate-900"
                  : "text-slate-200 hover:bg-white/10"
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <button
          className="mt-6 w-full rounded-lg border border-white/20 px-3 py-2 text-sm font-semibold text-slate-200 transition hover:bg-white/10"
          onClick={() => {
            clearSession();
            router.push("/login");
          }}
        >
          Log out
        </button>
      </aside>
      <main className="w-full space-y-6">{children}</main>
    </div>
  );
}
