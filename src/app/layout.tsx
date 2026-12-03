import type { Metadata, Viewport } from "next";
import { Toaster } from "sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SessionProvider } from "@/lib/auth/session";
import { QueryProvider } from "@/lib/query/client";
import { geistMono, inter, rowan, satoshi } from "@/styles/fonts";
import "@/styles/globals.css";

export const viewport: Viewport = { themeColor: "#F2F8FB" };

export const metadata: Metadata = {
  // absolute base for canonical URLs, Open Graph and the sitemap
  metadataBase: new URL("https://komputy.com"),
  applicationName: "Komputy",
  title: { default: "Komputy", template: "%s · Komputy" },
  description: "IFRS 9 expected credit loss and IFRS 16 lease accounting for banks and finance teams.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${satoshi.variable} ${inter.variable} ${geistMono.variable} ${rowan.variable} h-full`}>
      <body className="min-h-full bg-bg-default font-default text-content-default antialiased">
        <TooltipProvider>
          <QueryProvider>
            <SessionProvider>{children}</SessionProvider>
          </QueryProvider>
        </TooltipProvider>
        <Toaster closeButton className="pointer-events-auto" />
      </body>
    </html>
  );
}
