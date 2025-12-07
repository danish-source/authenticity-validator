const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';

export interface ApiResponse<T> {
  message?: string;
  id?: string;
  data?: T;
  error?: string;
}

class ApiService {
  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'An error occurred');
    }

    return response.json();
  }

  // CREATE
  async create<T>(collection: string, data: any, documentId?: string): Promise<ApiResponse<T>> {
    return this.request<ApiResponse<T>>('/data', {
      method: 'POST',
      body: JSON.stringify({ collection, document: documentId, data }),
    });
  }

  // READ - Get all documents
  async getAll<T>(collection: string, options?: {
    limit?: number;
    orderBy?: { field: string; direction?: 'asc' | 'desc' };
    where?: { field: string; operator: string; value: any };
  }): Promise<T[]> {
    const params = new URLSearchParams();
    if (options?.limit) params.append('limit', options.limit.toString());
    if (options?.orderBy) params.append('orderBy', JSON.stringify(options.orderBy));
    if (options?.where) params.append('where', JSON.stringify(options.where));

    const queryString = params.toString();
    const endpoint = `/data/${collection}${queryString ? `?${queryString}` : ''}`;
    
    return this.request<T[]>(endpoint);
  }

  // READ - Get single document
  async getById<T>(collection: string, documentId: string): Promise<T> {
    return this.request<T>(`/data/${collection}/${documentId}`);
  }

  // UPDATE
  async update<T>(collection: string, documentId: string, data: any): Promise<ApiResponse<T>> {
    return this.request<ApiResponse<T>>(`/data/${collection}/${documentId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  // DELETE
  async delete(collection: string, documentId: string): Promise<ApiResponse<void>> {
    return this.request<ApiResponse<void>>(`/data/${collection}/${documentId}`, {
      method: 'DELETE',
    });
  }
}

export const apiService = new ApiService();
