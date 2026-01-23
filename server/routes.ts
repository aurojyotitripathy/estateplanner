import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { isAuthenticated } from "./replit_integrations/auth";
import { insertWebinarSchema, insertRegistrationSchema, registrationFormSchema } from "@shared/schema";
import { getUncachableStripeClient, getStripePublishableKey } from "./stripeClient";

// Middleware to check if user is active
async function checkUserActive(req: Request, res: Response, next: Function) {
  const user = (req as any).user;
  if (!user?.claims?.sub) {
    return next(); // Let isAuthenticated handle this
  }
  
  const profile = await storage.getProfile(user.claims.sub);
  if (profile && profile.isActive === false) {
    return res.status(403).json({ message: "Account is deactivated. Please contact support." });
  }
  
  next();
}

// Middleware to check admin role
async function isAdmin(req: Request, res: Response, next: Function) {
  const user = (req as any).user;
  if (!user?.claims?.sub) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  
  const profile = await storage.getProfile(user.claims.sub);
  
  // Check if account is active
  if (profile && profile.isActive === false) {
    return res.status(403).json({ message: "Account is deactivated. Please contact support." });
  }
  
  if (!profile || profile.role !== "ADMIN") {
    return res.status(403).json({ message: "Forbidden: Admin access required" });
  }
  
  next();
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // ==================== PUBLIC ROUTES ====================
  
  // Get visible webinars (public)
  app.get("/api/webinars", async (req, res) => {
    try {
      const webinars = await storage.getVisibleWebinars();
      res.json(webinars);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Get single webinar (public)
  app.get("/api/webinars/:id", async (req, res) => {
    try {
      const webinar = await storage.getWebinar(req.params.id);
      if (!webinar) {
        return res.status(404).json({ message: "Webinar not found" });
      }
      // Don't expose meeting info publicly
      const { meetingUrl, meetingPassword, ...publicWebinar } = webinar;
      res.json(publicWebinar);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Register for webinar (requires authentication)
  app.post("/api/registrations", isAuthenticated, checkUserActive, async (req: any, res) => {
    try {
      const parsed = registrationFormSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: parsed.error.message });
      }

      const { name, email, phone, webinarId } = parsed.data;

      // Get webinar
      const webinar = await storage.getWebinar(webinarId);
      if (!webinar) {
        return res.status(404).json({ message: "Webinar not found" });
      }

      // Check if webinar is in the past
      if (new Date(webinar.date) < new Date()) {
        return res.status(400).json({ message: "This webinar has already ended" });
      }

      // Get authenticated user ID
      const userId = req.user.claims.sub;

      // Create registration
      const registration = await storage.createRegistration({
        webinarId,
        userId,
        name,
        email,
        phone: phone || null,
        status: webinar.isFree ? "CONFIRMED" : "PAYMENT_PENDING",
      });

      // If paid webinar, create Stripe checkout session
      if (!webinar.isFree && webinar.price && webinar.price > 0) {
        try {
          const stripe = await getUncachableStripeClient();
          const baseUrl = `${req.protocol}://${req.get('host')}`;

          const session = await stripe.checkout.sessions.create({
            payment_method_types: ["card"],
            line_items: [
              {
                price_data: {
                  currency: "usd",
                  product_data: {
                    name: webinar.title,
                    description: webinar.description || "Estate Planning Webinar",
                  },
                  unit_amount: webinar.price,
                },
                quantity: 1,
              },
            ],
            mode: "payment",
            success_url: `${baseUrl}/registration/success/${registration.id}`,
            cancel_url: `${baseUrl}/webinars/${webinarId}`,
            customer_email: email,
            metadata: {
              registrationId: registration.id,
              webinarId,
            },
          });

          // Update registration with Stripe session ID
          await storage.updateRegistration(registration.id, {
            stripeSessionId: session.id,
          });

          return res.json({ checkoutUrl: session.url });
        } catch (error: any) {
          console.error("Stripe error:", error);
          return res.status(500).json({ message: "Payment processing error" });
        }
      }

      // Free registration - redirect to success page
      res.json({ 
        id: registration.id,
        redirectUrl: `/registration/success/${registration.id}` 
      });
    } catch (error: any) {
      console.error("Registration error:", error);
      res.status(500).json({ message: error.message });
    }
  });

  // Get registration by ID (for success page)
  // SECURITY: Strip sensitive meeting info from public endpoint
  app.get("/api/registrations/:id", async (req, res) => {
    try {
      const registration = await storage.getRegistrationWithWebinar(req.params.id);
      if (!registration) {
        return res.status(404).json({ message: "Registration not found" });
      }
      // Remove sensitive meeting credentials from webinar data
      const { meetingUrl, meetingPassword, ...safeWebinar } = registration.webinar;
      res.json({
        ...registration,
        webinar: safeWebinar,
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // ==================== AUTHENTICATED ROUTES ====================

  // Get current user profile
  app.get("/api/profile", isAuthenticated, checkUserActive, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      let profile = await storage.getProfile(userId);
      
      // Create profile if doesn't exist
      if (!profile) {
        profile = await storage.createProfile({ userId, role: "CUSTOMER" });
      }
      
      res.json(profile);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Update profile
  app.patch("/api/profile", isAuthenticated, checkUserActive, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { phone, emailNotifications, reminderNotifications, marketingEmails } = req.body;
      
      const updateData: any = {};
      if (phone !== undefined) updateData.phone = phone;
      if (emailNotifications !== undefined) updateData.emailNotifications = emailNotifications;
      if (reminderNotifications !== undefined) updateData.reminderNotifications = reminderNotifications;
      if (marketingEmails !== undefined) updateData.marketingEmails = marketingEmails;
      
      let profile = await storage.getProfile(userId);
      if (!profile) {
        profile = await storage.createProfile({ userId, role: "CUSTOMER", ...updateData });
      } else {
        profile = await storage.updateProfile(userId, updateData);
      }
      
      res.json(profile);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Get customer registrations
  app.get("/api/customer/registrations", isAuthenticated, checkUserActive, async (req: any, res) => {
    try {
      const email = req.user.claims.email;
      if (!email) {
        return res.status(400).json({ message: "Email not available" });
      }
      
      const registrations = await storage.getRegistrationsByUser(email);
      res.json(registrations);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // ==================== ADMIN ROUTES ====================

  // Admin stats
  app.get("/api/admin/stats", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const stats = await storage.getStats();
      res.json(stats);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Admin: Get all users
  app.get("/api/admin/users", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const search = req.query.search as string | undefined;
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;

      const result = await storage.getUsersWithProfiles({ search, page, limit });
      res.json(result);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Admin: Update user role
  app.patch("/api/admin/users/:id/role", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const { role } = req.body;
      if (!["CUSTOMER", "ADMIN"].includes(role)) {
        return res.status(400).json({ message: "Invalid role" });
      }

      const userId = req.params.id;
      const profile = await storage.updateUserRole(userId, role);
      res.json(profile);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Admin: Update user profile (phone, notes)
  app.patch("/api/admin/users/:id/profile", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const { phone, notes } = req.body;
      const userId = req.params.id;
      const profile = await storage.updateUserProfile(userId, { phone, notes });
      res.json(profile);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Admin: Toggle user active status
  app.patch("/api/admin/users/:id/status", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const { isActive } = req.body;
      if (typeof isActive !== "boolean") {
        return res.status(400).json({ message: "isActive must be a boolean" });
      }

      const userId = req.params.id;
      const profile = await storage.toggleUserActive(userId, isActive);
      if (!profile) {
        return res.status(404).json({ message: "User profile not found" });
      }
      res.json(profile);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Admin: Get user's registrations (includes both userId and email-based lookups)
  app.get("/api/admin/users/:id/registrations", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const userId = req.params.id;
      // Get user email to also find email-based registrations
      const user = await storage.getUserById(userId);
      const email = user?.email;
      
      const registrations = await storage.getRegistrationsByUserId(userId, email);
      res.json(registrations);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Admin: Get all webinars
  app.get("/api/admin/webinars", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const webinars = await storage.getAllWebinars();
      res.json(webinars);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Admin: Create webinar
  app.post("/api/admin/webinars", isAuthenticated, isAdmin, async (req, res) => {
    try {
      // Convert date string to Date object if needed
      const body = {
        ...req.body,
        date: req.body.date ? new Date(req.body.date) : undefined,
      };
      
      const webinar = await storage.createWebinar(body);
      res.status(201).json(webinar);
    } catch (error: any) {
      console.error("Webinar creation error:", error);
      res.status(500).json({ message: error.message });
    }
  });

  // Admin: Update webinar
  app.patch("/api/admin/webinars/:id", isAuthenticated, isAdmin, async (req, res) => {
    try {
      // Convert date string to Date object if present
      const body = {
        ...req.body,
        ...(req.body.date && { date: new Date(req.body.date) }),
      };
      
      const webinar = await storage.updateWebinar(req.params.id, body);
      if (!webinar) {
        return res.status(404).json({ message: "Webinar not found" });
      }
      res.json(webinar);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Admin: Delete webinar
  app.delete("/api/admin/webinars/:id", isAuthenticated, isAdmin, async (req, res) => {
    try {
      await storage.deleteWebinar(req.params.id);
      res.status(204).send();
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Admin: Get registrations for webinar
  app.get("/api/admin/webinars/:id/registrations", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const registrations = await storage.getRegistrationsByWebinar(req.params.id);
      res.json(registrations);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // ==================== APP SETTINGS ROUTES ====================

  // Admin: Get all app settings
  app.get("/api/admin/settings", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const settings = await storage.getAllSettings();
      
      // Convert to key-value map for easier consumption
      const settingsMap: Record<string, string | null> = {};
      settings.forEach(s => {
        settingsMap[s.key] = s.value;
      });
      
      res.json({ settings: settingsMap, raw: settings });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Admin: Update app settings
  app.patch("/api/admin/settings", isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const { settings } = req.body;
      const userId = req.user.claims.sub;
      
      if (!settings || typeof settings !== "object") {
        return res.status(400).json({ message: "Settings object required" });
      }
      
      // Convert settings object to array of settings to upsert
      const settingsToUpsert = Object.entries(settings).map(([key, value]) => ({
        key,
        value: value as string,
        updatedBy: userId,
      }));
      
      await storage.upsertSettings(settingsToUpsert);
      
      // Return updated settings
      const updatedSettings = await storage.getAllSettings();
      const settingsMap: Record<string, string | null> = {};
      updatedSettings.forEach(s => {
        settingsMap[s.key] = s.value;
      });
      
      res.json({ settings: settingsMap });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Admin: Check integration status (for display purposes)
  app.get("/api/admin/integrations-status", isAuthenticated, isAdmin, async (req, res) => {
    try {
      // Check which integrations are configured
      const stripeConfigured = !!process.env.STRIPE_SECRET_KEY;
      const googleConfigured = !!process.env.GOOGLE_CLIENT_ID;
      const databaseConfigured = !!process.env.DATABASE_URL;
      
      res.json({
        stripe: stripeConfigured,
        google: googleConfigured,
        database: databaseConfigured,
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  return httpServer;
}
