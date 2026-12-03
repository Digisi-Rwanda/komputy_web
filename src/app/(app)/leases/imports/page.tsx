import { redirect } from "next/navigation";

// LC-02 moved into New lease (import flow); history lives there.
export default function ImportsPage() {
  redirect("/leases/new?mode=import");
}
