export type Role = "ADMIN" | "DONOR" | "HOSPITAL";

export interface SessionUser {
  id: number;
  fullName: string;
  email: string;
  role: Role;
  phone?: string | null;
}

export interface SessionData {
  accessToken: string;
  user: SessionUser;
}
