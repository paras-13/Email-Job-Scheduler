// User type from backend
export interface User {
  id: number
  email: string
  name: string
  avatar?: string | null
}

// Auth response from backend
export interface AuthResponse {
  token: string
  user: User
}

// Auth context type
export interface AuthContextType {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (token: string, user: User) => void
  logout: () => void
  setLoading: (loading: boolean) => void
}
