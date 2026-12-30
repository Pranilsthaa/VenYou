import axios from "axios";
import { apiError } from "./errors";
import { browserAuth } from "./session";

export const apiInstance = axios.create({
  baseURL: "/api",
  timeout: 15_000,
  allowAbsoluteUrls: false,
});

apiInstance.interceptors.request.use(async (config) => {
  const auth = await browserAuth();
  const session = await auth?.getSession();
  const token = session?.data.session?.access_token;
  if (token) config.headers.set("Authorization", `Bearer ${token}`);
  return config;
});

apiInstance.interceptors.response.use(undefined, (error) => {
  throw apiError(error);
});
