import type { ProductId } from "@/content/landing/footer";
import { cn } from "@/lib/utils";

/** Glyphs for the four Komputy modules (sized by the caller). */
export function ProductGlyph({ product, className }: { product: ProductId; className?: string }) {
  switch (product) {
    case "credit-score":
      return (
        <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" fill="none" viewBox="0 0 32 32" className={className}>
          <circle cx="27" cy="16" r="5" fill="currentColor" />
          <circle cx="5" cy="16" r="5" fill="currentColor" />
          <circle cx="16" cy="27" r="5" fill="currentColor" />
          <circle cx="16" cy="5" r="5" fill="currentColor" />
        </svg>
      );
    case "ecl":
      return (
        <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" fill="none" viewBox="0 0 10 10" className={className}>
          <path stroke="currentColor" strokeLinecap="round" strokeWidth="3.333" d="M2.333 6.333v2M7.667 1.667v6.666" />
        </svg>
      );
    case "leases":
      return (
        <svg xmlns="http://www.w3.org/2000/svg" width="11" height="10" fill="none" viewBox="0 0 11 10" className={className}>
          <path stroke="currentColor" strokeLinecap="round" strokeWidth="3.333" d="M5.5 5.667v-4M5.5 5.667l-3.333 2M5.5 5.667l3.333 2" />
        </svg>
      );
    case "ifrs17":
      return (
        <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" fill="none" viewBox="0 0 12 12" className={className}>
          <path
            fill="currentColor"
            d="M7.311 2.624a1.126 1.126 0 0 1 1.506-.077l.086.077 1.519 1.52.18.199a2.626 2.626 0 0 1-.18 3.514L8.903 9.375l-.086.078a1.126 1.126 0 0 1-1.506-1.669l1.52-1.52.048-.058a.38.38 0 0 0 0-.412l-.048-.06-1.52-1.518-.077-.086a1.126 1.126 0 0 1 .077-1.506M3.183 2.547A1.126 1.126 0 0 1 4.766 4.13l-.078.086-1.52 1.519a.375.375 0 0 0 0 .53l1.52 1.52.078.085a1.125 1.125 0 0 1-1.583 1.583l-.086-.078-1.519-1.518a2.626 2.626 0 0 1 0-3.713l1.519-1.52z"
          />
        </svg>
      );
  }
}

const footerColors: Record<ProductId, string> = {
  "credit-score": "bg-purple-400 text-purple-900",
  ecl: "bg-green-400 text-green-900",
  leases: "bg-orange-400 text-orange-900",
  ifrs17: "bg-neutral-400 text-neutral-900",
};

const navColors: Record<ProductId, [string, string]> = {
  "credit-score": ["bg-violet-400", "text-violet-900"],
  ecl: ["bg-green-400", "text-green-900"],
  leases: ["bg-orange-400", "text-orange-900"],
  ifrs17: ["bg-neutral-400", "text-neutral-900"],
};

/** 16px colored product badge used in footer link lists. */
export function ProductBadge({ product }: { product: ProductId }) {
  return (
    <span className={cn("flex size-4 items-center justify-center rounded border border-black/5", footerColors[product])}>
      <ProductGlyph product={product} className="size-2.5" />
    </span>
  );
}

/** Product badge used in the nav menus (`sm` = desktop card, `md` = mobile list). */
export function NavProductBadge({ product, size = "sm" }: { product: ProductId; size?: "sm" | "md" }) {
  const [bg, fg] = navColors[product];
  return (
    <div className={cn("flex items-center justify-center rounded", size === "sm" ? "size-4" : "size-5", bg)}>
      <ProductGlyph product={product} className={cn(size === "sm" ? "size-2.5" : "size-3", fg)} />
    </div>
  );
}
