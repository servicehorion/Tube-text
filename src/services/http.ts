export type ApiError = {
  status: number;
  message: string;
};

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "";
const USE_MOCK = API_BASE_URL === "";

async function parseResponse<T>(res: Response): Promise<T> {
  if (res.ok) {
    return (await res.json()) as T;
  }
  const text = await res.text();
  throw {
    status: res.status,
    message: text || res.statusText,
  } satisfies ApiError;
}

export async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  if (USE_MOCK) {
    const { mockRequest } = await import("./mockServer");
    const res = await mockRequest(path, options);
    if (!res.ok) {
      throw { status: res.status, message: res.message };
    }
    return res.data as T;
  }
  const url = `${API_BASE_URL}${path}`;
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers ?? {}),
  };
  const res = await fetch(url, { ...options, headers });
  return parseResponse<T>(res);
}
