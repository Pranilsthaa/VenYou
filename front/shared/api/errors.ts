import axios from "axios";

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
  }
}

export function apiError(error: unknown) {
  if (!axios.isAxiosError(error)) return error;
  const status = error.response?.status;
  if (!status) {
    const timedOut =
      error.code === "ECONNABORTED" || error.code === "ETIMEDOUT";
    return new ApiError(
      timedOut
        ? "Request timed out. Check the latest data before retrying."
        : "Cannot reach VenueOS. Check your connection.",
    );
  }
  if (status === 401) return new ApiError("Please sign in again.", status);
  const message = error.response?.data?.message;
  const detail = Array.isArray(message)
    ? message.filter((m) => typeof m === "string").join(" ")
    : message;
  return new ApiError(
    status >= 500
      ? "Service unavailable. Try again later."
      : typeof detail === "string" && detail
        ? detail
        : "Request failed.",
    status,
  );
}
