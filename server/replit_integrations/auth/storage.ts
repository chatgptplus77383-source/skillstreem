import { users, type User, type UpsertUser } from "@shared/models/auth";
import { memDb } from "../../mem_db";

// Interface for auth storage operations
// (IMPORTANT) These user operations are mandatory for Replit Auth.
export interface IAuthStorage {
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
}

class AuthStorage implements IAuthStorage {
  async getUser(id: string): Promise<User | undefined> {
    return memDb.users.get(id);
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const existing = memDb.users.get(userData.id!);
    const user: User = {
      id: userData.id!,
      email: userData.email ?? null,
      firstName: userData.firstName ?? null,
      lastName: userData.lastName ?? null,
      profileImageUrl: userData.profileImageUrl ?? null,
      createdAt: existing?.createdAt ?? new Date(),
      updatedAt: new Date(),
    };
    memDb.users.set(user.id, user);
    return user;
  }
}

export const authStorage = new AuthStorage();
