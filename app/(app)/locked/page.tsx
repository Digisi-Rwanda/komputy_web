import { redirect } from "next/navigation";

// The "Locked" crumb has no page of its own; locked products are listed on the Hub.
export default function Page() {
  redirect("/hub");
}
