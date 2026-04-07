export interface User {
  id: number;
  email: string;
  name: string;
  role: 'ADMIN' | 'TECHNICIAN' | 'CUSTOMER';
  phone?: string;
  address?: string;
  customerId?: number;
  technicianId?: number;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  phone: string;
  address: string;
}

export interface AuthResponse {
  user: User;
  token: string;
  expiresIn: number;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}
