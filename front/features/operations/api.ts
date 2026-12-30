import { apiInstance } from "@/shared/api/apiInstance";

export async function scanTicket(code: string) {
  return (
    await apiInstance.post<{ title: string; label: string }>("/scan", { code })
  ).data;
}
