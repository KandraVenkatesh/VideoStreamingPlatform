// Get API URL with proper fallback
const getApiUrl = () => {
  try {
    return (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_URL) || 'http://localhost:5000/api'
  } catch (error) {
    console.warn('Failed to access import.meta.env, using fallback API URL')
    return 'http://localhost:5000/api'
  }
}

const API_BASE_URL = getApiUrl()

interface ApiResponse<T = any> {
  success: boolean
  data?: T
  message?: string
  error?: string
  errors?: any[]
  pagination?: {
    currentPage: number
    totalPages: number
    totalItems?: number
    hasNextPage: boolean
    hasPrevPage: boolean
  }
}

class ApiError extends Error {
  constructor(
    message: string,
    public statusCode?: number,
    public errors?: any[]
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

class ApiClient {
  private baseURL: string
  private token: string | null = null

  constructor(baseURL: string) {
    this.baseURL = baseURL
    this.token = localStorage.getItem('auth_token')
  }

  setToken(token: string | null) {
    this.token = token
    if (token) {
      localStorage.setItem('auth_token', token)
    } else {
      localStorage.removeItem('auth_token')
    }
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = `${this.baseURL}${endpoint}`
    
    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...(this.token && { Authorization: `Bearer ${this.token}` }),
        ...options.headers,
      },
      ...options,
    }

    try {
      const response = await fetch(url, config)
      const data: ApiResponse<T> = await response.json()

      if (!response.ok) {
        throw new ApiError(
          data.message || 'An error occurred',
          response.status,
          data.errors
        )
      }

      return data
    } catch (error) {
      if (error instanceof ApiError) {
        throw error
      }
      
      throw new ApiError(
        error instanceof Error ? error.message : 'Network error occurred',
        0
      )
    }
  }

  // Auth methods
  async register(userData: {
    email: string
    password: string
    name: string
    isAdmin?: boolean
  }) {
    const response = await this.request<{ token: string; user: any }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    })
    
    if (response.data?.token) {
      this.setToken(response.data.token)
    }
    
    return response
  }

  async login(credentials: { email: string; password: string }) {
    const response = await this.request<{ token: string; user: any }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    })
    
    if (response.data?.token) {
      this.setToken(response.data.token)
    }
    
    return response
  }

  async getProfile() {
    return this.request<any>('/auth/profile')
  }

  async updateProfile(profileData: { name?: string; email?: string }) {
    return this.request<any>('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(profileData),
    })
  }

  // Video methods
  async getVideos(params: {
    page?: number
    limit?: number
    genre?: string
    search?: string
    rating?: string
    year?: number
    sort?: string
  } = {}) {
    const searchParams = new URLSearchParams()
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined) {
        searchParams.append(key, value.toString())
      }
    })

    return this.request<any[]>(`/videos?${searchParams}`)
  }

  async getVideo(id: string) {
    return this.request<any>(`/videos/${id}`)
  }

  async uploadVideo(formData: FormData) {
    return this.request<any>('/videos', {
      method: 'POST',
      headers: {
        ...(this.token && { Authorization: `Bearer ${this.token}` }),
      },
      body: formData,
    })
  }

  async likeVideo(id: string) {
    return this.request(`/videos/${id}/like`, {
      method: 'POST',
    })
  }

  // Watchlist methods
  async getWatchlist() {
    return this.request<any[]>('/watchlist')
  }

  async addToWatchlist(videoId: string) {
    return this.request(`/watchlist/${videoId}`, {
      method: 'POST',
    })
  }

  async removeFromWatchlist(videoId: string) {
    return this.request(`/watchlist/${videoId}`, {
      method: 'DELETE',
    })
  }

  // User methods
  async updateSubscription(plan: string) {
    return this.request('/users/subscription', {
      method: 'PUT',
      body: JSON.stringify({ plan }),
    })
  }

  async updateParentalControls(controls: {
    enabled: boolean
    maxRating?: string
    blockedContent?: string[]
  }) {
    return this.request('/users/parental-controls', {
      method: 'PUT',
      body: JSON.stringify(controls),
    })
  }

  // Analytics methods
  async recordView(data: {
    videoId: string
    watchTime: number
    completed: boolean
  }) {
    return this.request('/analytics/view', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  async getViewingHistory(page = 1, limit = 20) {
    return this.request(`/analytics/history?page=${page}&limit=${limit}`)
  }

  async getRecommendations(limit = 10) {
    return this.request(`/analytics/recommendations?limit=${limit}`)
  }

  async getStats() {
    return this.request('/analytics/stats')
  }

  // Admin methods
  async getAdminStats() {
    return this.request('/admin/stats')
  }

  async getUsers(params: {
    page?: number
    limit?: number
    search?: string
    subscription?: string
  } = {}) {
    const searchParams = new URLSearchParams()
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined) {
        searchParams.append(key, value.toString())
      }
    })

    return this.request(`/admin/users?${searchParams}`)
  }

  async updateUser(id: string, userData: {
    subscription?: string
    isAdmin?: boolean
  }) {
    return this.request(`/admin/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(userData),
    })
  }

  logout() {
    this.setToken(null)
  }
}

export const api = new ApiClient(API_BASE_URL)
export { ApiError }
export type { ApiResponse }