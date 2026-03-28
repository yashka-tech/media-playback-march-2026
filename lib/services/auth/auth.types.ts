// Request DTOs (API spec)
export interface LoginDto {
  usernameOrEmail: string;
  password: string;
}

export interface RegisterDto {
  organization_id: string;
  username: string;
  email: string;
  password: string;
  role: UserRole;
}

export interface RefreshDto {
  refreshToken: string;
}

export interface ValidateDto {
  token: string;
}

// User role enum matching API
export enum UserRole {
  ADMIN = "ADMIN",
  OPERATOR = "OPERATOR",
  DISPLAY = "DISPLAY",
}

export interface User {
  id: string;
  organization_id: string;
  username: string;
  email: string;
  role: UserRole;
  is_active: boolean;
  created_at: string;
  updated_at?: string;
  deleted_at?: string | null;
}

// Auth responses (API returns user in login/register)
export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
}

export interface RefreshResponse {
  accessToken: string;
  refreshToken?: string;
  expiresIn?: number;
}

export interface ValidateResponse {
  sub: string;
  orgId: string;
  role: UserRole;
  permissions: string[];
}

// Aliases for backward compatibility
export type SignUpDto = RegisterDto;
export type SignUpResponse = LoginResponse;
export type AuthResponse = LoginResponse;
