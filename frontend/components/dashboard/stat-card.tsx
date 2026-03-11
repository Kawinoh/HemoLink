import { ReactNode } from "react";
import clsx from "clsx";

interface StatCardProps {
  label: string;
  value: string | number;
  hint?: string;
  icon?: ReactNode;
  tone?: "crimson" | "mint" | "amber" | "blue" | "violet";
}

const TONE_STYLES: Record<NonNullable<StatCardProps["tone"]>, string> = {
  crimson:
    "border-red-200/80 bg-gradient-to-br from-red-50/95 via-white to-red-100/60",
  mint: "border-teal-200/80 bg-gradient-to-br from-teal-50/95 via-white to-emerald-100/60",
  amber:
    "border-amber-200/80 bg-gradient-to-br from-amber-50/95 via-white to-orange-100/60",
  blue: "border-sky-200/80 bg-gradient-to-br from-sky-50/95 via-white to-blue-100/60",
  violet:
    "border-indigo-200/80 bg-gradient-to-br from-indigo-50/95 via-white to-violet-100/60",
};

export function StatCard({ label, value, hint, icon, tone = "blue" }: StatCardProps) {
  return (
    <div
      className={clsx(
        "rounded-2xl border p-5 shadow-glass backdrop-blur-md",
        TONE_STYLES[tone],
      )}
    >
      <div className="mb-3 flex items-center justify-between">
        <p className="text-sm font-semibold uppercase tracking-wide text-slate-500">{label}</p>
        {icon}
      </div>
      <p className="text-3xl font-black text-slate-900">{value}</p>
      {hint ? <p className="mt-2 text-sm text-slate-600">{hint}</p> : null}
    </div>
  );
}
