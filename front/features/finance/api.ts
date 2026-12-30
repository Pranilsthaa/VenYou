import { useResource } from "@/shared/queries";
import type { FinanceReport } from "@/shared/models";
import { apiInstance } from "@/shared/api/apiInstance";

type Entry =
  | { event: number; description: string; amount: number }
  | { event: number; code: string; discount: number };

export async function saveEntry(input: Entry) {
  await apiInstance.post("code" in input ? "/promo" : "/expense", input);
}

export function useFinance() {
  return useResource<FinanceReport>("finance", "/finance");
}

export function useOverview() {
  return useResource<{ sales: number; sold: number; scanned: number }>(
    "overview",
    "/overview",
  );
}
