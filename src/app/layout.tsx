import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Figtree, Noto_Sans_Kannada } from "next/font/google";
import { getLocale } from "@/lib/i18n";
import "./globals.css";

const bricolage = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-bricolage", display: "swap" });
const figtree = Figtree({ subsets: ["latin"], variable: "--font-figtree", display: "swap" });
const notoKn = Noto_Sans_Kannada({ subsets: ["kannada"], variable: "--font-noto-kn", display: "swap" });

export const metadata: Metadata = {
  title: "Akshara Fruits Cart",
  description: "Fresh fruits delivered from the market. Pick your fruits and order on WhatsApp.",
};

export const viewport: Viewport = { themeColor: "#14532d", width: "device-width", initialScale: 1 };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();
  return (
    <html lang={locale} className={`${bricolage.variable} ${figtree.variable} ${notoKn.variable}`}>
      <body className="min-h-dvh font-sans antialiased">{children}</body>
    </html>
  );
}
