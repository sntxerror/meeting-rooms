import type { ApiErrorBody } from "./api.types";
import { API_BASE_URL } from "./config";
import { ApiError } from "./errors";

async function readError(response: Response): Promise<ApiError> {
  const body = (await response.json().catch(() => null)) as ApiErrorBody | null;
  return new ApiError(
    body?.message ?? `Ошибка сервера (${response.status})`,
    response.status,
    body?.violations,
  );
}

export async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  let response: Response;

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers: { "Content-Type": "application/json", ...init.headers },
    });
  } catch (error) {
    // Aborts are intentional and must stay distinguishable from network failures.
    if (init.signal?.aborted) throw error;
    throw new ApiError("Не удалось связаться с сервером", 0);
  }

  if (!response.ok) throw await readError(response);
  if (response.status === 204) return undefined as T;

  return (await response.json()) as T;
}
