import clsx from "clsx";
import { ReactNode } from "react";

interface CardProps {
  title?: string;
  subtitle?: string;
  className?: string;
  children: ReactNode;
}

export function Card({ title, subtitle, className, children }: CardProps) {
  return (
    <section
      className={clsx(
        "rounded-2xl border border-white/20 bg-white/85 p-5 shadow-glass backdrop-blur-md",
        className
      )}
    >
      {(title || subtitle) && (
        <header className="mb-4">
          {title ? (
            <h3 className="text-base font-semibold text-slate-900">{title}</h3>
          ) : null}
          {subtitle ? (
            <p className="text-sm text-slate-600">{subtitle}</p>
          ) : null}
        </header>
      )}
      {children}
    </section>
  );
}
