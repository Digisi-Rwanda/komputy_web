import { LogoWall } from "@/components/marketing/organisms/logo-wall";
import type { LogoWallContent } from "@/content/landing/logo-wall";
import { customersLogoGridContent } from "@/content/pages/customers";

/** Customers-page logo wall: the shared LogoWall (hover quote cards, mobile flip) without a tagline. */
export function CustomersPageLogoGrid({
  content = customersLogoGridContent,
}: {
  content?: LogoWallContent;
}) {
  return <LogoWall content={content} />;
}
