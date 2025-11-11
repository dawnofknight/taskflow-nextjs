import { z } from "zod";

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Error handling
class ApiError extends Error {
  constructor(
    message: string,
    public statusCode: number,
    public response?: any
  ) {
    super(message);
    this.name = "ApiError";
  }
}

// Base API service
export class ApiService {
  private baseUrl: string;
  private defaultHeaders: Record<string, string>;

  constructor(baseUrl: string = "/api") {
    this.baseUrl = baseUrl;
    this.defaultHeaders = {
      "Content-Type": "application/json",
    };
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    const headers = {
      ...this.defaultHeaders,
      ...options.headers,
    };

    // Add auth token if available
    const token = this.getAuthToken();
    if (token) {
      (headers as Record<string, string>)["Authorization"] = `Bearer ${token}`;
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      const result = await response.json();

      if (!response.ok) {
        throw new ApiError(
          result.message || "API request failed",
          response.status,
          result
        );
      }

      return result;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }

      // Network or other errors
      throw new ApiError(
        error instanceof Error ? error.message : "Network error occurred",
        0
      );
    }
  }

  private getAuthToken(): string | null {
    if (typeof window !== "undefined") {
      // Try to get token from localStorage or cookies
      return localStorage.getItem("auth_token") || null;
    }
    return null;
  }

  // HTTP methods
  protected async get<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: "GET" });
  }

  protected async post<T>(endpoint: string, data?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: "POST",
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  protected async put<T>(endpoint: string, data?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: "PUT",
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  protected async delete<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: "DELETE" });
  }
}

// Auth API service
export class AuthApiService extends ApiService {
  async login(data: { email: string; password: string; rememberMe?: boolean }) {
    return this.post<ApiResponse<{ user: any; token: string }>>(
      "/auth/login",
      data
    );
  }

  async register(data: { name: string; email: string; password: string }) {
    return this.post<ApiResponse<{ user: any; token: string }>>(
      "/auth/register",
      data
    );
  }

  async logout() {
    return this.post<ApiResponse<void>>("/auth/logout");
  }

  async getCurrentUser() {
    return this.get<ApiResponse<{ user: any }>>("/auth/me");
  }
}

// Tasks API service
export class TasksApiService extends ApiService {
  async getTasks(params?: {
    page?: number;
    limit?: number;
    status?: string;
    search?: string;
    sortBy?: string;
    sortOrder?: "asc" | "desc";
  }) {
    const queryParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          queryParams.append(key, String(value));
        }
      });
    }

    const queryString = queryParams.toString();
    const endpoint = `/tasks${queryString ? `?${queryString}` : ""}`;

    return this.get<ApiResponse<PaginatedResponse<any>>>(endpoint);
  }

  async getTask(id: string) {
    return this.get<ApiResponse<{ task: any }>>(`/tasks/${id}`);
  }

  async createTask(data: {
    title: string;
    description?: string;
    status: string;
  }) {
    return this.post<ApiResponse<{ task: any }>>("/tasks", data);
  }

  async updateTask(
    id: string,
    data: {
      title?: string;
      description?: string;
      status?: string;
      changes?: any[];
    }
  ) {
    return this.put<ApiResponse<{ task: any }>>(`/tasks/${id}`, data);
  }

  async deleteTask(id: string) {
    return this.delete<ApiResponse<void>>(`/tasks/${id}`);
  }

  async getTaskStats() {
    return this.get<ApiResponse<{ stats: any }>>("/tasks/stats");
  }
}

// Create singleton instances
export const authApi = new AuthApiService();
export const tasksApi = new TasksApiService();

// Export types
// PaginatedResponse is already exported as an interface above, so no need to re-export as type
export { ApiError };
