import { sql, relations } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, boolean, integer, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Re-export auth models
export * from "./models/auth";

// Enums
export const userRoleEnum = pgEnum("user_role", ["CUSTOMER", "ADMIN"]);
export const registrationStatusEnum = pgEnum("registration_status", ["PENDING", "CONFIRMED", "CANCELLED", "PAYMENT_PENDING", "PAID"]);

// Extended users table with role
export const userProfiles = pgTable("user_profiles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().unique(),
  role: userRoleEnum("role").default("CUSTOMER").notNull(),
  phone: varchar("phone", { length: 20 }),
  stripeCustomerId: varchar("stripe_customer_id"),
  isActive: boolean("is_active").default(true).notNull(),
  notes: text("notes"),
  emailNotifications: boolean("email_notifications").default(true).notNull(),
  reminderNotifications: boolean("reminder_notifications").default(true).notNull(),
  marketingEmails: boolean("marketing_emails").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Webinars table
export const webinars = pgTable("webinars", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  content: text("content"),
  date: timestamp("date").notNull(),
  duration: integer("duration").default(60),
  isFree: boolean("is_free").default(true).notNull(),
  price: integer("price").default(0),
  stripePriceId: varchar("stripe_price_id"),
  stripeProductId: varchar("stripe_product_id"),
  meetingUrl: varchar("meeting_url"),
  meetingPassword: varchar("meeting_password"),
  isVisible: boolean("is_visible").default(true).notNull(),
  maxAttendees: integer("max_attendees"),
  imageUrl: varchar("image_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// App settings table (key-value store for admin configuration)
export const appSettings = pgTable("app_settings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  key: varchar("key", { length: 100 }).notNull().unique(),
  value: text("value"),
  description: text("description"),
  category: varchar("category", { length: 50 }).default("general"),
  updatedAt: timestamp("updated_at").defaultNow(),
  updatedBy: varchar("updated_by"),
});

// Registrations table
export const registrations = pgTable("registrations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  webinarId: varchar("webinar_id").notNull().references(() => webinars.id),
  userId: varchar("user_id"),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 255 }).notNull(),
  phone: varchar("phone", { length: 20 }),
  status: registrationStatusEnum("status").default("PENDING").notNull(),
  stripeSessionId: varchar("stripe_session_id"),
  stripePaymentIntentId: varchar("stripe_payment_intent_id"),
  calendarInviteSent: boolean("calendar_invite_sent").default(false),
  emailConfirmationSent: boolean("email_confirmation_sent").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Relations
export const webinarsRelations = relations(webinars, ({ many }) => ({
  registrations: many(registrations),
}));

export const registrationsRelations = relations(registrations, ({ one }) => ({
  webinar: one(webinars, {
    fields: [registrations.webinarId],
    references: [webinars.id],
  }),
}));

export const userProfilesRelations = relations(userProfiles, ({ }) => ({}));

// Insert schemas
export const insertUserProfileSchema = createInsertSchema(userProfiles).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertWebinarSchema = createInsertSchema(webinars).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertRegistrationSchema = createInsertSchema(registrations).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertAppSettingSchema = createInsertSchema(appSettings).omit({
  id: true,
  updatedAt: true,
});

// Form schemas with validation
export const webinarFormSchema = insertWebinarSchema.extend({
  title: z.string().min(1, "Title is required"),
  date: z.string().or(z.date()),
  price: z.number().min(0).optional(),
});

export const registrationFormSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Valid email is required"),
  phone: z.string().optional(),
  webinarId: z.string(),
});

// Types
export type InsertUserProfile = z.infer<typeof insertUserProfileSchema>;
export type UserProfile = typeof userProfiles.$inferSelect;

export type InsertWebinar = z.infer<typeof insertWebinarSchema>;
export type Webinar = typeof webinars.$inferSelect;

export type InsertRegistration = z.infer<typeof insertRegistrationSchema>;
export type Registration = typeof registrations.$inferSelect;

export type InsertAppSetting = z.infer<typeof insertAppSettingSchema>;
export type AppSetting = typeof appSettings.$inferSelect;
