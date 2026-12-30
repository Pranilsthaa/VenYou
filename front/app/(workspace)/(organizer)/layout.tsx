"use client";
import { redirect } from "next/navigation";
import { useSession } from "@/features/auth/useSession";

export default function OrganizerLayout({ children }: LayoutProps<"/">) {
  const session = useSession();
  if (!session.data?.org) redirect("/discover");
  return children;
}
