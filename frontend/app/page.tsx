import Link from "next/link";
import { Activity, BellRing, Droplet, Gauge, ShieldCheck } from "lucide-react";
import { Card } from "@/components/ui/card";

const highlights = [
  {
    title: "Real-Time Stock Visibility",
    text: "Track blood availability by group, Rh factor, and location across multiple blood banks.",
    icon: Gauge
  },
  {
    title: "Emergency Alerts",
    text: "Broadcast urgent shortages to admins, hospitals, and eligible donors in seconds.",
    icon: BellRing
  },
  {
    title: "Safe Expiry Tracking",
    text: "Identify near-expiry units early and block expired units from allocation.",
    icon: ShieldCheck
  },
  {
    title: "Faster Request Fulfillment",
    text: "Create, approve, and fulfill blood requests with auditable status changes.",
    icon: Activity
  }
];

export default function HomePage() {
  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-12 sm:px-6 lg:px-8">
      <section className="hero-grid relative overflow-hidden rounded-3xl border border-white/30 bg-white/80 p-8 shadow-glass backdrop-blur-xl sm:p-12">
        <div className="absolute right-4 top-4 animate-pulseGlow rounded-full bg-red-500/20 p-4">
          <Droplet className="h-8 w-8 text-crimson" />
        </div>
        <p className="fade-in-up mb-3 inline-flex rounded-full bg-red-100 px-3 py-1 text-xs font-bold uppercase tracking-wide text-red-800">
          Web-Based Blood Intelligence Platform
        </p>
        <h1 className="fade-in-up text-4xl font-black leading-tight text-slate-900 sm:text-5xl">
          HemoLink brings donors, hospitals, and blood banks into one live system.
        </h1>
        <p className="fade-in-up mt-5 max-w-3xl text-lg text-slate-700">
          Register donors, monitor inventory in real time, process urgent requests,
          and reduce blood wastage with automated expiry tracking and role-based workflows.
        </p>
        <div className="fade-in-up mt-8 flex flex-wrap items-center gap-3">
          <Link
            href="/register"
            className="rounded-xl bg-crimson px-6 py-3 text-sm font-bold text-white transition hover:bg-red-700"
          >
            Create Account
          </Link>
          <Link
            href="/login"
            className="rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-100"
          >
            Access Dashboard
          </Link>
        </div>
      </section>

      <section className="mt-8 grid gap-4 sm:grid-cols-2">
        {highlights.map((item) => (
          <Card key={item.title} className="fade-in-up">
            <div className="mb-4 inline-flex rounded-xl bg-slate-900 p-2 text-white">
              <item.icon className="h-5 w-5" />
            </div>
            <h2 className="text-lg font-bold text-slate-900">{item.title}</h2>
            <p className="mt-2 text-sm text-slate-600">{item.text}</p>
          </Card>
        ))}
      </section>
    </div>
  );
}
