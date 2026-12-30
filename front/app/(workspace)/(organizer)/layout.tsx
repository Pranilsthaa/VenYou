"use client";
import { redirect } from "next/navigation";
import { useWorkspace } from "@/shared/Workspace";
export default function OrganizerLayout({ children }: LayoutProps<"/">) {
  if (!useWorkspace().org) redirect("/discover");
  return children;
}
