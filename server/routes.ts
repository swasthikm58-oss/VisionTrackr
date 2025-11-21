import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { generateToken, authenticateToken, requireRole, type AuthRequest } from "./middleware/auth";
import bcrypt from "bcryptjs";
import { loginSchema, registerSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Authentication Routes
  app.post("/api/auth/register", async (req, res) => {
    try {
      const validatedData = registerSchema.parse(req.body);

      // Check if user already exists
      const existingUser = await storage.getUserByEmail(validatedData.email);
      if (existingUser) {
        return res.status(400).json({ message: "Email already registered" });
      }

      const existingUsername = await storage.getUserByUsername(validatedData.username);
      if (existingUsername) {
        return res.status(400).json({ message: "Username already taken" });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(validatedData.password, 10);

      // Create user
      const user = await storage.createUser({
        ...validatedData,
        password: hashedPassword,
      });

      // Remove password from response
      const { password, ...userWithoutPassword } = user;

      // Generate token
      const token = generateToken(user);

      res.status(201).json({
        message: "User registered successfully",
        token,
        user: userWithoutPassword,
      });
    } catch (error: any) {
      console.error("Registration error:", error);
      res.status(400).json({ message: error.message || "Registration failed" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const validatedData = loginSchema.parse(req.body);

      // Find user
      const user = await storage.getUserByEmail(validatedData.email);
      if (!user) {
        return res.status(401).json({ message: "Invalid email or password" });
      }

      // Check password
      const isValidPassword = await bcrypt.compare(validatedData.password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ message: "Invalid email or password" });
      }

      // Remove password from response
      const { password, ...userWithoutPassword } = user;

      // Generate token
      const token = generateToken(user);

      res.json({
        message: "Login successful",
        token,
        user: userWithoutPassword,
      });
    } catch (error: any) {
      console.error("Login error:", error);
      res.status(400).json({ message: error.message || "Login failed" });
    }
  });

  // Resource Routes
  app.get("/api/resources", authenticateToken, async (req, res) => {
    try {
      const resources = await storage.getAllResources();
      res.json(resources);
    } catch (error: any) {
      console.error("Error fetching resources:", error);
      res.status(500).json({ message: "Failed to fetch resources" });
    }
  });

  app.get("/api/resources/:id", authenticateToken, async (req, res) => {
    try {
      const resource = await storage.getResource(req.params.id);
      if (!resource) {
        return res.status(404).json({ message: "Resource not found" });
      }
      res.json(resource);
    } catch (error: any) {
      console.error("Error fetching resource:", error);
      res.status(500).json({ message: "Failed to fetch resource" });
    }
  });

  // Room Routes
  app.get("/api/rooms", authenticateToken, async (req, res) => {
    try {
      const rooms = await storage.getAllRooms();
      res.json(rooms);
    } catch (error: any) {
      console.error("Error fetching rooms:", error);
      res.status(500).json({ message: "Failed to fetch rooms" });
    }
  });

  // Booking Routes
  app.get("/api/bookings", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const bookings = await storage.getBookingsByUser(req.userId!);
      res.json(bookings);
    } catch (error: any) {
      console.error("Error fetching bookings:", error);
      res.status(500).json({ message: "Failed to fetch bookings" });
    }
  });

  app.get("/api/bookings/active", authenticateToken, async (req, res) => {
    try {
      const bookings = await storage.getActiveBookings();
      res.json(bookings);
    } catch (error: any) {
      console.error("Error fetching active bookings:", error);
      res.status(500).json({ message: "Failed to fetch active bookings" });
    }
  });

  app.post("/api/bookings", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const bookingData = {
        ...req.body,
        userId: req.userId,
        status: "confirmed" as const,
      };

      // Check for conflicts
      const hasConflict = await storage.checkBookingConflict(
        bookingData.resourceId,
        new Date(bookingData.startTime),
        new Date(bookingData.endTime)
      );

      if (hasConflict) {
        return res.status(409).json({
          message: "Resource is already booked for the selected time period",
        });
      }

      const booking = await storage.createBooking(bookingData);
      res.status(201).json(booking);
    } catch (error: any) {
      console.error("Error creating booking:", error);
      res.status(400).json({ message: error.message || "Failed to create booking" });
    }
  });

  app.post("/api/bookings/check-conflict", authenticateToken, async (req, res) => {
    try {
      const { resourceId, startTime, endTime, excludeBookingId } = req.body;

      const hasConflict = await storage.checkBookingConflict(
        resourceId,
        new Date(startTime),
        new Date(endTime),
        excludeBookingId
      );

      res.json({
        hasConflict,
        message: hasConflict
          ? "Resource is already booked for this time period"
          : "Resource is available for booking",
      });
    } catch (error: any) {
      console.error("Error checking conflict:", error);
      res.status(400).json({ message: error.message || "Failed to check availability" });
    }
  });

  // Usage Logging Routes
  app.get("/api/usage/recent", authenticateToken, async (req, res) => {
    try {
      const logs = await storage.getRecentUsageLogs(10);
      res.json(logs);
    } catch (error: any) {
      console.error("Error fetching usage logs:", error);
      res.status(500).json({ message: "Failed to fetch usage logs" });
    }
  });

  app.post("/api/usage/start", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const { resourceId, bookingId, notes } = req.body;

      // Check if there's already an active session
      const existingLog = await storage.getActiveUsageLog(resourceId, req.userId!);
      if (existingLog) {
        return res.status(400).json({
          message: "You already have an active session for this resource",
        });
      }

      const usageLog = await storage.createUsageLog({
        resourceId,
        userId: req.userId!,
        bookingId: bookingId || null,
        startTime: new Date(),
        detectedByCV: false,
        notes: notes || null,
        endTime: null,
        duration: null,
      });

      // Update resource status to in_use
      await storage.updateResourceStatus(resourceId, "in_use");

      res.status(201).json(usageLog);
    } catch (error: any) {
      console.error("Error starting usage session:", error);
      res.status(400).json({ message: error.message || "Failed to start usage session" });
    }
  });

  app.post("/api/usage/stop/:id", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const usageLog = await storage.completeUsageLog(req.params.id, new Date());
      if (!usageLog) {
        return res.status(404).json({ message: "Usage log not found" });
      }

      // Update resource status back to available
      await storage.updateResourceStatus(usageLog.resourceId, "available");

      res.json(usageLog);
    } catch (error: any) {
      console.error("Error stopping usage session:", error);
      res.status(400).json({ message: error.message || "Failed to stop usage session" });
    }
  });

  // CV Detection Placeholder Endpoints
  app.post("/api/cv/detect-start", authenticateToken, async (req: AuthRequest, res) => {
    try {
      // Placeholder for future CV detection integration
      // This would integrate with computer vision services to detect resource usage
      const { resourceId, imageData } = req.body;

      // Mock detection result
      const detectionResult = {
        detected: Math.random() > 0.5,
        confidence: Math.random(),
        resourceId,
        timestamp: new Date(),
        message: "CV detection is currently a placeholder. Integration pending.",
      };

      res.json(detectionResult);
    } catch (error: any) {
      console.error("CV detection error:", error);
      res.status(500).json({ message: "CV detection service unavailable" });
    }
  });

  app.post("/api/cv/detect-stop", authenticateToken, async (req: AuthRequest, res) => {
    try {
      // Placeholder for future CV detection integration
      const { resourceId, imageData } = req.body;

      const detectionResult = {
        detected: Math.random() > 0.5,
        confidence: Math.random(),
        resourceId,
        timestamp: new Date(),
        message: "CV detection is currently a placeholder. Integration pending.",
      };

      res.json(detectionResult);
    } catch (error: any) {
      console.error("CV detection error:", error);
      res.status(500).json({ message: "CV detection service unavailable" });
    }
  });

  // Stats Routes
  app.get("/api/stats/quick", authenticateToken, async (req, res) => {
    try {
      const stats = await storage.getQuickStats();
      res.json(stats);
    } catch (error: any) {
      console.error("Error fetching stats:", error);
      res.status(500).json({ message: "Failed to fetch statistics" });
    }
  });

  // Analytics Routes
  app.get("/api/analytics/resource-usage", authenticateToken, requireRole("admin"), async (req, res) => {
    try {
      const logs = await storage.getAllUsageLogs();
      const usage = logs.reduce((acc: any, log: any) => {
        acc[log.resourceId] = (acc[log.resourceId] || 0) + (log.duration || 0);
        return acc;
      }, {});
      res.json({ usage, total: logs.length });
    } catch (error: any) {
      console.error("Error fetching analytics:", error);
      res.status(500).json({ message: "Failed to fetch analytics" });
    }
  });

  app.get("/api/analytics/booking-stats", authenticateToken, requireRole("admin"), async (req, res) => {
    try {
      const bookings = await storage.getAllBookings();
      const stats = {
        total: bookings.length,
        confirmed: bookings.filter((b: any) => b.status === "confirmed").length,
        completed: bookings.filter((b: any) => b.status === "completed").length,
        cancelled: bookings.filter((b: any) => b.status === "cancelled").length,
      };
      res.json(stats);
    } catch (error: any) {
      console.error("Error fetching booking stats:", error);
      res.status(500).json({ message: "Failed to fetch booking stats" });
    }
  });

  app.get("/api/analytics/active-usage", authenticateToken, async (req, res) => {
    try {
      const logs = await storage.getAllUsageLogs();
      const active = logs.filter((l: any) => !l.endTime);
      res.json({ active, count: active.length });
    } catch (error: any) {
      console.error("Error fetching active usage:", error);
      res.status(500).json({ message: "Failed to fetch active usage" });
    }
  });

  // Maintenance Reports Routes
  app.get("/api/reports", authenticateToken, async (req: AuthRequest, res) => {
    try {
      if (req.user?.role !== "admin") {
        return res.status(403).json({ message: "Insufficient permissions" });
      }
      const reports = await storage.getAllReports();
      res.json(reports);
    } catch (error: any) {
      console.error("Error fetching reports:", error);
      res.status(500).json({ message: "Failed to fetch reports" });
    }
  });

  app.post("/api/reports", authenticateToken, requireRole("admin"), async (req: AuthRequest, res) => {
    try {
      const { title, reportType, startDate, endDate, data } = req.body;
      const report = await storage.createReport({
        title,
        reportType,
        generatedBy: req.userId!,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        data: JSON.stringify(data),
      });
      res.status(201).json(report);
    } catch (error: any) {
      console.error("Error creating report:", error);
      res.status(400).json({ message: error.message || "Failed to create report" });
    }
  });

  app.patch("/api/reports/:id/status", authenticateToken, requireRole("admin"), async (req: AuthRequest, res) => {
    try {
      const { status } = req.body;
      const report = await storage.getReport(req.params.id);
      if (!report) {
        return res.status(404).json({ message: "Report not found" });
      }
      res.json({ ...report, status });
    } catch (error: any) {
      console.error("Error updating report:", error);
      res.status(500).json({ message: "Failed to update report" });
    }
  });

  // QR-Based Usage Routes
  app.get("/api/qr/:qrId", authenticateToken, async (req, res) => {
    try {
      const resource = await storage.getResource(req.params.qrId);
      if (!resource) {
        return res.status(404).json({ message: "Resource not found" });
      }
      res.json(resource);
    } catch (error: any) {
      console.error("Error fetching resource via QR:", error);
      res.status(500).json({ message: "Failed to fetch resource" });
    }
  });

  app.post("/api/qr/:qrId/start", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const resource = await storage.getResource(req.params.qrId);
      if (!resource) {
        return res.status(404).json({ message: "Resource not found" });
      }
      const usageLog = await storage.createUsageLog({
        resourceId: resource.id,
        userId: req.userId!,
        startTime: new Date(),
        detectedByCV: false,
        endTime: null,
        duration: null,
      });
      res.status(201).json(usageLog);
    } catch (error: any) {
      console.error("Error starting QR usage:", error);
      res.status(400).json({ message: error.message || "Failed to start usage" });
    }
  });

  app.post("/api/qr/:qrId/stop", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const { logId } = req.body;
      const usageLog = await storage.completeUsageLog(logId, new Date());
      if (!usageLog) {
        return res.status(404).json({ message: "Usage log not found" });
      }
      res.json(usageLog);
    } catch (error: any) {
      console.error("Error stopping QR usage:", error);
      res.status(400).json({ message: error.message || "Failed to stop usage" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
