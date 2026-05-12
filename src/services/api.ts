const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

class ApiError extends Error {
  constructor(message: string, public status: number) {
    super(message);
    this.name = 'ApiError';
  }
}

const getToken = () => localStorage.getItem('planit_token');

async function request<T>(
  method: string,
  endpoint: string,
  data?: unknown,
  isFormData = false,
): Promise<T> {
  const headers: Record<string, string> = {};
  const token = getToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;
  if (!isFormData) headers['Content-Type'] = 'application/json';

  const res = await fetch(`${BASE_URL}${endpoint}`, {
    method,
    headers,
    body: isFormData ? (data as FormData) : data ? JSON.stringify(data) : undefined,
  });

  const json = await res.json();
  if (!res.ok) throw new ApiError(json.message || 'Request failed', res.status);
  return json;
}

export const api = {
  get:    <T>(url: string)                        => request<T>('GET',    url),
  post:   <T>(url: string, data?: unknown)        => request<T>('POST',   url, data),
  put:    <T>(url: string, data?: unknown)        => request<T>('PUT',    url, data),
  delete: <T>(url: string)                        => request<T>('DELETE', url),
  upload: <T>(url: string, formData: FormData)    => request<T>('POST',   url, formData, true),
};

export { ApiError };
