import { AppStorage } from '../storage/asyncStorage';

export interface ApiResponse<T> {
  data: T | null;
  status: number;
  ok: boolean;
  error?: string;
}

export class ApiClient {
  private static timeoutMs = 5000;

  private static async getBaseUrl(): Promise<string> {
    return await AppStorage.getServerUrl();
  }

  static async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const baseUrl = await this.getBaseUrl();
    const url = `${baseUrl.replace(/\/+$/, '')}${endpoint.startsWith('/') ? '' : '/'}${endpoint}`;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          ...(options.headers || {}),
        },
      });

      clearTimeout(timer);

      if (!response.ok) {
        return {
          data: null,
          status: response.status,
          ok: false,
          error: `HTTP Error ${response.status}: ${response.statusText}`,
        };
      }

      // Handle 204 No Content
      if (response.status === 204) {
        return {
          data: null,
          status: 204,
          ok: true,
        };
      }

      const data = await response.json();
      return {
        data,
        status: response.status,
        ok: true,
      };
    } catch (error: any) {
      clearTimeout(timer);
      const isAbort = error.name === 'AbortError';
      const message = isAbort
        ? 'Network request timed out. Server unreachable.'
        : error.message || 'Network connection failed.';
      return {
        data: null,
        status: 0,
        ok: false,
        error: message,
      };
    }
  }

  static async get<T>(endpoint: string): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { method: 'GET' });
  }

  static async post<T>(endpoint: string, body: any): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: JSON.stringify(body),
    });
  }

  static async put<T>(endpoint: string, body: any): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: JSON.stringify(body),
    });
  }

  static async patch<T>(endpoint: string, body: any): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'PATCH',
      body: JSON.stringify(body),
    });
  }

  static async delete<T>(endpoint: string): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { method: 'DELETE' });
  }

  static async checkHealth(): Promise<boolean> {
    try {
      const res = await this.get<{ status: string }>('/health');
      return res.ok && res.data?.status === 'ok';
    } catch {
      return false;
    }
  }
}
