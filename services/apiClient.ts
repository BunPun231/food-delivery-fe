// Base URL pointing to the Kong API Gateway routing table
export const API_BASE_URL = 'http://10.0.2.2:8000'; // Standard Android Emulator localhost IP mapping (or localhost for iOS/web)

export const USE_MOCK = true; // Set to false to trigger real API calls to backend services

export async function requestApi<T>(
  path: string,
  options?: RequestInit
): Promise<{ success: boolean; data?: T; error?: any }> {
  if (USE_MOCK) {
    console.log(`[API MOCK] Accessing endpoint: ${path}`);
    return { success: false, error: 'Mock mode active' };
  }

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
      ...options,
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const json = await response.json();
    return { success: true, data: json.data as T };
  } catch (error) {
    console.warn(`[API ERROR] Fetch failed for ${path}:`, error);
    return { success: false, error };
  }
}
