import { Header } from "@/components/organisms/Header";
import { Footer } from "@/components/organisms/Footer";

/** Ruled sheet shared by every marketing page: white column between hairline rails, hatched gutters. */
export default function MarketingLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="min-h-screen bg-[repeating-linear-gradient(0deg,transparent_0_5px,rgb(228_231_236/0.7)_5px_6px)]">
      <div className="mx-auto max-w-[1320px] overflow-x-clip border-x border-line bg-paper">
        <Header />
        <main id="main">{children}</main>
        <Footer />
      </div>
    </div>
  );
}
