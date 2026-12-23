// The same shapes as the Java records in the backend

export type UserRole =
  'ADMIN' | 'MANAGER' | 'ACCOUNTANT' | 'SALES' | 'PURCHASING' | 'WAREHOUSE' | 'EMPLOYEE' | 'VIEWER';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface TokenResponse {
  accessToken: string;
  refreshToken: string;
}

export interface UserResponse {
  id: number;
  email: string;
  fullName: string;
  active: boolean;
  lastLoginAt: string | null;
  roles: UserRole[];
}
