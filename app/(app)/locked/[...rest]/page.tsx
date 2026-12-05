import { notFound } from "next/navigation";

// Every real path under this section has its own page now; anything else is a 404.
export default function Page() {
  notFound();
}
