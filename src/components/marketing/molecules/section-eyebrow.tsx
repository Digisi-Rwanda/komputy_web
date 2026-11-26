import { ProductIcon, type Product } from "./product-icon";

/** Product badge + product label above product section headings. */
export function SectionEyebrow({ product, label }: { product: Product; label: string }) {
  return (
    <div className="flex items-center gap-2">
      <ProductIcon product={product} />
      <span className="text-xs font-medium text-neutral-600">{label}</span>
    </div>
  );
}
