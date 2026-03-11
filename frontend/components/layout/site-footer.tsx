import Link from "next/link";
import { Facebook, Instagram, Linkedin, Twitter, Youtube } from "lucide-react";

const socialLinks = [
  {
    label: "Facebook",
    href: "https://facebook.com",
    icon: Facebook,
    className: "bg-[#1877F2] text-white hover:bg-[#1668d8]",
  },
  {
    label: "Instagram",
    href: "https://instagram.com",
    icon: Instagram,
    className: "bg-[#E1306C] text-white hover:bg-[#c72a5f]",
  },
  {
    label: "X",
    href: "https://x.com",
    icon: Twitter,
    className: "bg-black text-white hover:bg-slate-800",
  },
  {
    label: "LinkedIn",
    href: "https://linkedin.com",
    icon: Linkedin,
    className: "bg-[#0A66C2] text-white hover:bg-[#0956a1]",
  },
  {
    label: "YouTube",
    href: "https://youtube.com",
    icon: Youtube,
    className: "bg-[#FF0000] text-white hover:bg-[#d40000]",
  },
];

export function SiteFooter() {
  return (
    <footer className="mt-10 border-t border-slate-200/70 bg-white/65 backdrop-blur-lg">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center gap-2">
          {socialLinks.map((social) => (
            <Link
              key={social.label}
              href={social.href}
              target="_blank"
              rel="noreferrer"
              aria-label={social.label}
              className={`inline-flex h-10 w-10 items-center justify-center rounded-full transition ${social.className}`}
            >
              <social.icon className="h-5 w-5" />
            </Link>
          ))}
        </div>
        <p className="text-sm font-medium text-slate-700">
          © {new Date().getFullYear()} HemoLink. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
