import clsx from "clsx";
import { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary" | "ghost" | "danger";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
}

const variantMap: Record<Variant, string> = {
  primary:
    "bg-crimson text-white hover:bg-red-700 focus-visible:ring-red-300 shadow-lg shadow-red-900/20",
  secondary:
    "bg-mint text-slate-900 hover:bg-teal-400 focus-visible:ring-teal-200 shadow-lg shadow-teal-900/20",
  ghost:
    "bg-white/10 text-white hover:bg-white/20 focus-visible:ring-white/30 border border-white/30",
  danger:
    "bg-red-600 text-white hover:bg-red-700 focus-visible:ring-red-200 shadow-lg shadow-red-900/20"
};

export function Button({
  className,
  variant = "primary",
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={clsx(
        "inline-flex items-center justify-center rounded-xl px-4 py-2.5 text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent disabled:cursor-not-allowed disabled:opacity-50",
        variantMap[variant],
        className
      )}
      {...props}
    />
  );
}
