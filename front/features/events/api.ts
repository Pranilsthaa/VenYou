import { apiInstance } from "@/shared/api/apiInstance";

type Publication = {
  title: string;
  cover?: string;
  general: boolean;
  venue: number;
  starts: string;
  price: number;
};

export async function publishEvent(input: Publication) {
  return (await apiInstance.post<{ id: number }>("/publish", input)).data;
}
