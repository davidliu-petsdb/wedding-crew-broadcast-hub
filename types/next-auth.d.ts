import { DefaultSession } from "next-auth";
import { Role } from "@/lib/rbac";

declare module "next-auth" {
  interface Session {
    user: DefaultSession["user"] & {
      email: string;
      role: Role;
      displayName: string;
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    role?: Role;
    displayName?: string;
  }
}
