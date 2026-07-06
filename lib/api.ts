import { ApiResponse } from '@/types/api';

type ApiFetchOptions = RequestInit & {
  query?: Record<string, string | number | boolean | undefined>;
};

export async function apiFetch<T>(
  input: RequestInfo,
  options?: ApiFetchOptions,
): Promise<ApiResponse<T>> {
  let url = input;
  if (options?.query) {
    const params = new URLSearchParams();
    Object.entries(options.query).forEach(([key, value]) => {
      if (value !== undefined) {
        params.append(key, String(value));
      }
    });
    url += `?${params.toString()}`;
  }

  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data?.message || 'Đã xảy ra lỗi');
  }

  return data;
}
