import { redirect } from "next/navigation";

// The signed in landing page is now the Product Hub; old links (/home, /home?welcome=1) keep working.
export default async function HomeRedirect({ searchParams }: PageProps<"/home">) {
  const q = new URLSearchParams(Object.entries(await searchParams).flatMap(([k, v]) => (v === undefined ? [] : [[k, String(v)]]))).toString();
  redirect(q ? `/hub?${q}` : "/hub");
}
