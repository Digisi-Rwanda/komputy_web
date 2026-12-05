import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Geist_Mono } from "next/font/google";
import { GeistSans } from "geist/font/sans";
import "./globals.css";

// shortcut: HAL Matex is a commercial font taken from the reference site; buy licences before public launch.
const matex = localFont({
  src: "../public/fonts/HALMatex-Regular.woff2",
  variable: "--font-matex",
  display: "swap",
});
const matexBook = localFont({
  src: "../public/fonts/HALMatex-Book.woff2",
  variable: "--font-matex-book",
  display: "swap",
});
// Proto Mono's "A" reads as "R" in caps labels (APPROVED → RPPROUED), so labels use Geist Mono.
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-mono-ui", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://komputy.com"),
  title: { default: "Komputy · IFRS 9 & IFRS 16, auditor-ready in days", template: "%s" },
  openGraph: { siteName: "Komputy", type: "website", locale: "en_GB" },
  twitter: { card: "summary_large_image" },
  description:
    "Expected credit loss and lease accounting in one secure workspace, with every figure traced to its source.",
};

export const viewport: Viewport = { themeColor: "#ffffff" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${matex.variable} ${matexBook.variable} ${mono.variable} ${GeistSans.variable}`}>
      <body>{children}</body>
    </html>
  );
}
