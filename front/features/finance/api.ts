import { apiInstance } from "@/shared/api/apiInstance";

type Entry =
  | { event: number; description: string; amount: number }
  | { event: number; code: string; discount: number };

export async function saveEntry(input: Entry) {
  await apiInstance.post("code" in input ? "/promo" : "/expense", input);
}
