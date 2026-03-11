import Link from "next/link";
import Image from "next/image";
import { APP_NAME } from "@/lib/constants";

export function PublicNav() {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/50 bg-white/70 backdrop-blur-lg">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex items-center gap-3 text-xl font-black tracking-tight text-slate-900 transition hover:text-crimson"
        >
          <Image
            src="/assets/logo.png"
            alt="HemoLink Logo"
            width={42}
            height={42}
            className="rounded-xl border border-slate-200 bg-white p-1 shadow-sm"
            priority
          />
          <span>{APP_NAME}</span>
        </Link>
        <nav className="flex items-center gap-4 text-sm font-medium text-slate-700">
          <Link href="/about" className="transition hover:text-crimson">
            About
          </Link>
          <Link href="/login" className="transition hover:text-crimson">
            Login
          </Link>
          <Link
            href="/register"
            className="rounded-full bg-crimson px-4 py-2 text-white transition hover:bg-red-700"
          >
            Join
          </Link>
        </nav>
      </div>
    </header>
  );
}
