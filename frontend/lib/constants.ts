import { Role } from "./types";

export const APP_NAME = "HemoLink";
export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api";
export const SOCKET_URL =
  process.env.NEXT_PUBLIC_SOCKET_URL ?? "http://localhost:4000";

export const ROLE_HOME_ROUTE: Record<Role, string> = {
  ADMIN: "/dashboard/admin",
  DONOR: "/dashboard/donor",
  HOSPITAL: "/dashboard/hospital"
};
