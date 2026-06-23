// Base URL from environment variable - set EXPO_PUBLIC_API_URL in .env file.
// For web dev: use http://localhost:8000 (kubectl port-forward binds to 127.0.0.1)
// For Expo Go on phone: use http://<LAN_IP>:8000 (your machine's IP on shared Wi-Fi)
export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL ?? 'http://10.0.2.2:8000';

export const USE_MOCK = false;

/**
 * Core API request utility.
 * Automatically injects Authorization token when provided.
 * Routes all requests through Kong API Gateway at API_BASE_URL.
 * Times out after 10 seconds to prevent infinite loading spinners.
 */
export async function requestApi<T>(
  path: string,
  options?: RequestInit & { token?: string }
): Promise<{ success: boolean; data?: T; error?: any; statusCode?: number }> {
  if (USE_MOCK) {
    console.log(`[API MOCK] Accessing endpoint: ${path}`);
    return { success: false, error: 'Mock mode active' };
  }

  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options?.headers as Record<string, string>),
    };

    // Inject auth token if provided
    if (options?.token) {
      headers['Authorization'] = `Bearer ${options.token}`;
    }

    const { token: _ignored, ...fetchOptions } = options ?? {};

    // Abort after 10 seconds to prevent infinite spinner when API is unreachable
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);

    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...fetchOptions,
      headers,
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    const json = await response.json().catch(() => null);

    if (!response.ok) {
      const errMsg = json?.error?.message ?? json?.message ?? `HTTP ${response.status}`;
      console.warn(`[API ERROR] ${path} → ${response.status}: ${errMsg}`);
      return { success: false, error: errMsg, statusCode: response.status };
    }

    return { success: true, data: json?.data as T, statusCode: response.status };
  } catch (error: any) {
    if (error?.name === 'AbortError') {
      console.warn(`[API TIMEOUT] Request timed out after 10s: ${path}`);
      return { success: false, error: 'Request timeout', statusCode: 0 };
    }
    console.warn(`[API ERROR] Fetch failed for ${path}:`, error);
    return { success: false, error };
  }
}
