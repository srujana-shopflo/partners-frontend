const API_BASE_URL = 'https://stg-api.shopflo.com';

interface RequestOptions {
  method?: string;
  headers?: Record<string, string>;
  body?: unknown;
  requiresAuth?: boolean;
}

export async function apiClient<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', headers = {}, body, requiresAuth = false } = options;

  const defaultHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
    'x-shopflo-version': 'latest',
  };

  if (requiresAuth) {
    const token = localStorage.getItem('access_token');
    if (token) {
      defaultHeaders['Authorization'] = `Bearer ${token}`;
    }
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method,
    headers: { ...defaultHeaders, ...headers },
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data?.message || data?.error || `Request failed with status ${response.status}`);
  }

  return data as T;
}
