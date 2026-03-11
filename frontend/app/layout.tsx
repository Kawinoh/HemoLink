import type { Metadata } from "next";
import { Sora, Space_Grotesk } from "next/font/google";
import { LiveBackground } from "@/components/background/live-background";
import { PublicNav } from "@/components/layout/public-nav";
import { SiteFooter } from "@/components/layout/site-footer";
import "@/app/globals.css";

const bodyFont = Sora({
  subsets: ["latin"],
  variable: "--font-body",
  weight: ["400", "500", "600", "700"]
});

const headingFont = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-heading",
  weight: ["500", "600", "700"]
});

export const metadata: Metadata = {
  title: "HemoLink | Blood Donation & Inventory Platform",
  description:
    "HemoLink is a web-based blood donation and blood bank management system with realtime stock visibility and emergency alerts."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${bodyFont.variable} ${headingFont.variable}`}>
        <LiveBackground />
        <PublicNav />
        <div className="relative min-h-screen">
          {children}
          <SiteFooter />
        </div>
      </body>
    </html>
  );
}
