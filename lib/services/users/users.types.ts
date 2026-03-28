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
}

export interface ListUsersParams {
  organization_id?: string;
  is_active?: "true" | "false";
  role?: UserRole;
}

export interface UpdateUserDto {
  role?: UserRole;
  is_active?: boolean;
  username?: string;
  email?: string;
  password?: string;
}

export interface DeleteUserResponse {
  deleted: boolean;
  hard: boolean;
}
