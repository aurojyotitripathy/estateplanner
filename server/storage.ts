import { 
  users, 
  userProfiles, 
  webinars, 
  registrations,
  appSettings,
  type User,
  type UserProfile,
  type InsertUserProfile,
  type Webinar,
  type InsertWebinar,
  type Registration,
  type InsertRegistration,
  type AppSetting,
  type InsertAppSetting
} from "@shared/schema";
import { users as authUsers } from "@shared/models/auth";
import { db } from "./db";
import { eq, desc, and, like, or, sql, gte } from "drizzle-orm";

export interface IStorage {
  // User profiles
  getProfile(userId: string): Promise<UserProfile | undefined>;
  createProfile(profile: InsertUserProfile): Promise<UserProfile>;
  updateProfile(userId: string, data: Partial<InsertUserProfile>): Promise<UserProfile | undefined>;
  
  // Webinars
  getWebinar(id: string): Promise<Webinar | undefined>;
  getVisibleWebinars(): Promise<Webinar[]>;
  getAllWebinars(): Promise<Webinar[]>;
  createWebinar(webinar: InsertWebinar): Promise<Webinar>;
  updateWebinar(id: string, data: Partial<InsertWebinar>): Promise<Webinar | undefined>;
  deleteWebinar(id: string): Promise<void>;
  
  // Registrations
  getRegistration(id: string): Promise<Registration | undefined>;
  getRegistrationWithWebinar(id: string): Promise<(Registration & { webinar: Webinar }) | undefined>;
  getRegistrationsByUser(email: string): Promise<(Registration & { webinar: Webinar })[]>;
  getRegistrationsByWebinar(webinarId: string): Promise<Registration[]>;
  createRegistration(registration: InsertRegistration): Promise<Registration>;
  updateRegistration(id: string, data: Partial<InsertRegistration>): Promise<Registration | undefined>;
  
  // Admin
  getUsersWithProfiles(params: { search?: string; page: number; limit: number }): Promise<{ users: any[]; total: number }>;
  updateUserRole(userId: string, role: string): Promise<UserProfile | undefined>;
  getStats(): Promise<{ totalUsers: number; totalWebinars: number; upcomingWebinars: number; totalRegistrations: number }>;
  
  // App Settings
  getAllSettings(): Promise<AppSetting[]>;
  getSetting(key: string): Promise<AppSetting | undefined>;
  upsertSetting(data: InsertAppSetting): Promise<AppSetting>;
  upsertSettings(settings: InsertAppSetting[]): Promise<AppSetting[]>;
}

export class DatabaseStorage implements IStorage {
  // User profiles
  async getProfile(userId: string): Promise<UserProfile | undefined> {
    const [profile] = await db.select().from(userProfiles).where(eq(userProfiles.userId, userId));
    return profile;
  }

  async createProfile(profile: InsertUserProfile): Promise<UserProfile> {
    const [newProfile] = await db.insert(userProfiles).values(profile).returning();
    return newProfile;
  }

  async updateProfile(userId: string, data: Partial<InsertUserProfile>): Promise<UserProfile | undefined> {
    const [updated] = await db
      .update(userProfiles)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(userProfiles.userId, userId))
      .returning();
    return updated;
  }

  // Webinars
  async getWebinar(id: string): Promise<Webinar | undefined> {
    const [webinar] = await db.select().from(webinars).where(eq(webinars.id, id));
    return webinar;
  }

  async getVisibleWebinars(): Promise<Webinar[]> {
    return db
      .select()
      .from(webinars)
      .where(eq(webinars.isVisible, true))
      .orderBy(desc(webinars.date));
  }

  async getAllWebinars(): Promise<Webinar[]> {
    return db.select().from(webinars).orderBy(desc(webinars.date));
  }

  async createWebinar(webinar: InsertWebinar): Promise<Webinar> {
    const [newWebinar] = await db.insert(webinars).values(webinar).returning();
    return newWebinar;
  }

  async updateWebinar(id: string, data: Partial<InsertWebinar>): Promise<Webinar | undefined> {
    const [updated] = await db
      .update(webinars)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(webinars.id, id))
      .returning();
    return updated;
  }

  async deleteWebinar(id: string): Promise<void> {
    await db.delete(webinars).where(eq(webinars.id, id));
  }

  // Registrations
  async getRegistration(id: string): Promise<Registration | undefined> {
    const [registration] = await db.select().from(registrations).where(eq(registrations.id, id));
    return registration;
  }

  async getRegistrationWithWebinar(id: string): Promise<(Registration & { webinar: Webinar }) | undefined> {
    const result = await db
      .select()
      .from(registrations)
      .innerJoin(webinars, eq(registrations.webinarId, webinars.id))
      .where(eq(registrations.id, id));

    if (result.length === 0) return undefined;

    return {
      ...result[0].registrations,
      webinar: result[0].webinars,
    };
  }

  async getRegistrationsByUser(email: string): Promise<(Registration & { webinar: Webinar })[]> {
    const result = await db
      .select()
      .from(registrations)
      .innerJoin(webinars, eq(registrations.webinarId, webinars.id))
      .where(eq(registrations.email, email))
      .orderBy(desc(webinars.date));

    return result.map(r => ({
      ...r.registrations,
      webinar: r.webinars,
    }));
  }

  async getRegistrationsByWebinar(webinarId: string): Promise<Registration[]> {
    return db
      .select()
      .from(registrations)
      .where(eq(registrations.webinarId, webinarId))
      .orderBy(desc(registrations.createdAt));
  }

  async createRegistration(registration: InsertRegistration): Promise<Registration> {
    const [newRegistration] = await db.insert(registrations).values(registration).returning();
    return newRegistration;
  }

  async updateRegistration(id: string, data: Partial<InsertRegistration>): Promise<Registration | undefined> {
    const [updated] = await db
      .update(registrations)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(registrations.id, id))
      .returning();
    return updated;
  }

  // Admin
  async getUsersWithProfiles(params: { search?: string; page: number; limit: number }): Promise<{ users: any[]; total: number }> {
    const { search, page, limit } = params;
    const offset = (page - 1) * limit;

    let query = db
      .select()
      .from(authUsers)
      .leftJoin(userProfiles, eq(authUsers.id, userProfiles.userId));

    if (search) {
      query = query.where(
        or(
          like(authUsers.email, `%${search}%`),
          like(authUsers.firstName, `%${search}%`),
          like(authUsers.lastName, `%${search}%`)
        )
      ) as typeof query;
    }

    // Build count query with same search filter
    let countQuery = db
      .select({ count: sql<number>`count(*)` })
      .from(authUsers);
    
    if (search) {
      countQuery = countQuery.where(
        or(
          like(authUsers.email, `%${search}%`),
          like(authUsers.firstName, `%${search}%`),
          like(authUsers.lastName, `%${search}%`)
        )
      ) as typeof countQuery;
    }
    
    const [countResult] = await countQuery;

    const results = await query.limit(limit).offset(offset);

    const users = results.map(r => ({
      ...r.users,
      profile: r.user_profiles,
    }));

    return {
      users,
      total: Number(countResult?.count || 0),
    };
  }

  async updateUserRole(userId: string, role: string): Promise<UserProfile | undefined> {
    // Check if profile exists
    const existing = await this.getProfile(userId);
    
    if (existing) {
      const [updated] = await db
        .update(userProfiles)
        .set({ role: role as "CUSTOMER" | "ADMIN", updatedAt: new Date() })
        .where(eq(userProfiles.userId, userId))
        .returning();
      return updated;
    } else {
      // Create profile with role
      return this.createProfile({ userId, role: role as "CUSTOMER" | "ADMIN" });
    }
  }

  async updateUserProfile(userId: string, data: { phone?: string; notes?: string; isActive?: boolean }): Promise<UserProfile | undefined> {
    const existing = await this.getProfile(userId);
    
    if (existing) {
      const [updated] = await db
        .update(userProfiles)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(userProfiles.userId, userId))
        .returning();
      return updated;
    } else {
      return this.createProfile({ userId, ...data });
    }
  }

  async toggleUserActive(userId: string, isActive: boolean): Promise<UserProfile | undefined> {
    const existing = await this.getProfile(userId);
    
    if (existing) {
      const [updated] = await db
        .update(userProfiles)
        .set({ isActive, updatedAt: new Date() })
        .where(eq(userProfiles.userId, userId))
        .returning();
      return updated;
    }
    return undefined;
  }

  async getUserById(userId: string): Promise<any | undefined> {
    const [user] = await db.select().from(authUsers).where(eq(authUsers.id, userId));
    return user;
  }

  async isEmailDeactivated(email: string): Promise<boolean> {
    // Check if email belongs to a deactivated user
    const result = await db
      .select()
      .from(authUsers)
      .leftJoin(userProfiles, eq(authUsers.id, userProfiles.userId))
      .where(eq(authUsers.email, email));
    
    if (result.length > 0) {
      const profile = result[0].user_profiles;
      if (profile && profile.isActive === false) {
        return true;
      }
    }
    return false;
  }

  async getRegistrationsByUserId(userId: string, email?: string): Promise<(Registration & { webinar: Webinar })[]> {
    // Look up by userId OR email to capture both authenticated and unauthenticated registrations
    const whereClause = email 
      ? or(eq(registrations.userId, userId), eq(registrations.email, email))
      : eq(registrations.userId, userId);
    
    const result = await db
      .select()
      .from(registrations)
      .innerJoin(webinars, eq(registrations.webinarId, webinars.id))
      .where(whereClause)
      .orderBy(desc(webinars.date));

    return result.map(r => ({
      ...r.registrations,
      webinar: r.webinars,
    }));
  }

  async getStats(): Promise<{ totalUsers: number; totalWebinars: number; upcomingWebinars: number; totalRegistrations: number }> {
    const [usersCount] = await db.select({ count: sql<number>`count(*)` }).from(authUsers);
    const [webinarsCount] = await db.select({ count: sql<number>`count(*)` }).from(webinars);
    const [upcomingCount] = await db
      .select({ count: sql<number>`count(*)` })
      .from(webinars)
      .where(gte(webinars.date, new Date()));
    const [registrationsCount] = await db.select({ count: sql<number>`count(*)` }).from(registrations);

    return {
      totalUsers: Number(usersCount?.count || 0),
      totalWebinars: Number(webinarsCount?.count || 0),
      upcomingWebinars: Number(upcomingCount?.count || 0),
      totalRegistrations: Number(registrationsCount?.count || 0),
    };
  }

  // App Settings
  async getAllSettings(): Promise<AppSetting[]> {
    return db.select().from(appSettings).orderBy(appSettings.category, appSettings.key);
  }

  async getSetting(key: string): Promise<AppSetting | undefined> {
    const [setting] = await db.select().from(appSettings).where(eq(appSettings.key, key));
    return setting;
  }

  async upsertSetting(data: InsertAppSetting): Promise<AppSetting> {
    const existing = await this.getSetting(data.key);
    
    if (existing) {
      const [updated] = await db
        .update(appSettings)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(appSettings.key, data.key))
        .returning();
      return updated;
    } else {
      const [created] = await db.insert(appSettings).values(data).returning();
      return created;
    }
  }

  async upsertSettings(settings: InsertAppSetting[]): Promise<AppSetting[]> {
    const results: AppSetting[] = [];
    for (const setting of settings) {
      const result = await this.upsertSetting(setting);
      results.push(result);
    }
    return results;
  }
}

export const storage = new DatabaseStorage();
