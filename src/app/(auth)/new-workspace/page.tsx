import type { Metadata } from "next";
import { NewWorkspaceForm } from "@/components/komputy/auth/new-workspace-form";

export const metadata: Metadata = { title: "New workspace" };
export default function NewWorkspacePage() { return <NewWorkspaceForm />; }
