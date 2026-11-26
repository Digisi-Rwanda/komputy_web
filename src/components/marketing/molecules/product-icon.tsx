import { cn } from "@/lib/utils";

export type Product = "links" | "analytics" | "partners";

const colors: Record<Product, string> = {
  links: "bg-orange-400 text-orange-900",
  analytics: "bg-green-400 text-green-900",
  partners: "bg-purple-400 text-purple-900",
};

function Glyph({ product, className }: { product: Product; className?: string }) {
  if (product === "links")
    return (
      <svg className={className} fill="none" height="10" viewBox="0 0 11 10" width="11" xmlns="http://www.w3.org/2000/svg">
        <path d="M5.5 5.667v-4M5.5 5.667l-3.333 2M5.5 5.667l3.333 2" stroke="currentColor" strokeLinecap="round" strokeWidth="3.333" />
      </svg>
    );
  if (product === "analytics")
    return (
      <svg className={className} fill="none" height="10" viewBox="0 0 10 10" width="10" xmlns="http://www.w3.org/2000/svg">
        <path d="M2.333 6.333v2M7.667 1.667v6.666" stroke="currentColor" strokeLinecap="round" strokeWidth="3.333" />
      </svg>
    );
  return (
    <svg className={className} fill="none" height="32" viewBox="0 0 32 32" width="32" xmlns="http://www.w3.org/2000/svg">
      <circle cx="27" cy="16" fill="currentColor" r="5" />
      <circle cx="5" cy="16" fill="currentColor" r="5" />
      <circle cx="16" cy="27" fill="currentColor" r="5" />
      <circle cx="16" cy="5" fill="currentColor" r="5" />
    </svg>
  );
}

/** Small colored product badge (orange Links, green Analytics, purple Partners). */
export function ProductIcon({
  product,
  className,
  iconClassName = "size-2.5",
}: {
  product: Product;
  className?: string;
  iconClassName?: string;
}) {
  return (
    <span className={cn("flex size-4 items-center justify-center rounded border border-black/5", colors[product], className)}>
      <Glyph product={product} className={iconClassName} />
    </span>
  );
}
