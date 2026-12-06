import { Header } from "@/components/organisms/Header";
import { Footer } from "@/components/organisms/Footer";

/** Ruled sheet shared by every marketing page: full-width column between fixed hatched rails (none on mobile); content width is held by px-sheet padding inside. width is held by px-sheet padding inside. */
export default function MarketingLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="min-h-screen md:px-6 bg-[repeating-linear-gradient(0deg,transparent_0_5px,var(--color-hatch)_5px_6px)]">
      <div className="@container overflow-x-clip bg-paper md:border-x md:border-line">
        <Header />
        <main id="main">{children}</main>
        <Footer />
      </div>
    </div>
  );
}
