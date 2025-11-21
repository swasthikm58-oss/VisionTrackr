// Reference: javascript_database blueprint integration
import {
  users,
  rooms,
  resources,
  bookings,
  usageLogs,
  reports,
  type User,
  type InsertUser,
  type Room,
  type InsertRoom,
  type Resource,
  type InsertResource,
  type Booking,
  type InsertBooking,
  type UsageLog,
  type InsertUsageLog,
  type Report,
  type InsertReport,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, gte, lte, isNull, desc, sql } from "drizzle-orm";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Rooms
  getAllRooms(): Promise<Room[]>;
  getRoom(id: string): Promise<Room | undefined>;
  createRoom(room: InsertRoom): Promise<Room>;

  // Resources
  getAllResources(): Promise<Resource[]>;
  getResource(id: string): Promise<Resource | undefined>;
  createResource(resource: InsertResource): Promise<Resource>;
  updateResourceStatus(id: string, status: string): Promise<Resource | undefined>;

  // Bookings
  getAllBookings(): Promise<Booking[]>;
  getBookingsByUser(userId: string): Promise<Booking[]>;
  getActiveBookings(): Promise<Booking[]>;
  getBooking(id: string): Promise<Booking | undefined>;
  createBooking(booking: InsertBooking): Promise<Booking>;
  updateBookingStatus(id: string, status: string): Promise<Booking | undefined>;
  checkBookingConflict(resourceId: string, startTime: Date, endTime: Date, excludeBookingId?: string): Promise<boolean>;

  // Usage Logs
  getAllUsageLogs(): Promise<UsageLog[]>;
  getRecentUsageLogs(limit?: number): Promise<UsageLog[]>;
  getActiveUsageLog(resourceId: string, userId: string): Promise<UsageLog | undefined>;
  getUsageLog(id: string): Promise<UsageLog | undefined>;
  createUsageLog(log: InsertUsageLog): Promise<UsageLog>;
  completeUsageLog(id: string, endTime: Date): Promise<UsageLog | undefined>;

  // Reports
  getAllReports(): Promise<Report[]>;
  getReport(id: string): Promise<Report | undefined>;
  createReport(report: InsertReport): Promise<Report>;

  // Stats
  getQuickStats(): Promise<any>;
}

export class DatabaseStorage implements IStorage {
  // Users
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  // Rooms
  async getAllRooms(): Promise<Room[]> {
    return await db.select().from(rooms);
  }

  async getRoom(id: string): Promise<Room | undefined> {
    const [room] = await db.select().from(rooms).where(eq(rooms.id, id));
    return room || undefined;
  }

  async createRoom(room: InsertRoom): Promise<Room> {
    const [newRoom] = await db.insert(rooms).values(room).returning();
    return newRoom;
  }

  // Resources
  async getAllResources(): Promise<Resource[]> {
    return await db.select().from(resources);
  }

  async getResource(id: string): Promise<Resource | undefined> {
    const [resource] = await db.select().from(resources).where(eq(resources.id, id));
    return resource || undefined;
  }

  async createResource(resource: InsertResource): Promise<Resource> {
    const [newResource] = await db.insert(resources).values(resource).returning();
    return newResource;
  }

  async updateResourceStatus(id: string, status: string): Promise<Resource | undefined> {
    const [updated] = await db
      .update(resources)
      .set({ status: status as any })
      .where(eq(resources.id, id))
      .returning();
    return updated || undefined;
  }

  // Bookings
  async getAllBookings(): Promise<Booking[]> {
    return await db.select().from(bookings).orderBy(desc(bookings.startTime));
  }

  async getBookingsByUser(userId: string): Promise<Booking[]> {
    return await db
      .select()
      .from(bookings)
      .where(eq(bookings.userId, userId))
      .orderBy(desc(bookings.startTime));
  }

  async getActiveBookings(): Promise<Booking[]> {
    const now = new Date();
    return await db
      .select()
      .from(bookings)
      .where(
        and(
          gte(bookings.endTime, now),
          eq(bookings.status, "confirmed")
        )
      )
      .orderBy(bookings.startTime);
  }

  async getBooking(id: string): Promise<Booking | undefined> {
    const [booking] = await db.select().from(bookings).where(eq(bookings.id, id));
    return booking || undefined;
  }

  async createBooking(booking: InsertBooking): Promise<Booking> {
    const [newBooking] = await db.insert(bookings).values(booking).returning();
    return newBooking;
  }

  async updateBookingStatus(id: string, status: string): Promise<Booking | undefined> {
    const [updated] = await db
      .update(bookings)
      .set({ status: status as any })
      .where(eq(bookings.id, id))
      .returning();
    return updated || undefined;
  }

  async checkBookingConflict(
    resourceId: string,
    startTime: Date,
    endTime: Date,
    excludeBookingId?: string
  ): Promise<boolean> {
    let query = db
      .select()
      .from(bookings)
      .where(
        and(
          eq(bookings.resourceId, resourceId),
          sql`${bookings.status} != 'cancelled'`,
          sql`(${bookings.startTime} < ${endTime} AND ${bookings.endTime} > ${startTime})`
        )
      );

    if (excludeBookingId) {
      query = query.where(sql`${bookings.id} != ${excludeBookingId}`) as any;
    }

    const conflicts = await query;
    return conflicts.length > 0;
  }

  // Usage Logs
  async getAllUsageLogs(): Promise<UsageLog[]> {
    return await db.select().from(usageLogs).orderBy(desc(usageLogs.startTime));
  }

  async getRecentUsageLogs(limit: number = 10): Promise<UsageLog[]> {
    return await db
      .select()
      .from(usageLogs)
      .orderBy(desc(usageLogs.startTime))
      .limit(limit);
  }

  async getActiveUsageLog(resourceId: string, userId: string): Promise<UsageLog | undefined> {
    const [log] = await db
      .select()
      .from(usageLogs)
      .where(
        and(
          eq(usageLogs.resourceId, resourceId),
          eq(usageLogs.userId, userId),
          isNull(usageLogs.endTime)
        )
      )
      .orderBy(desc(usageLogs.startTime))
      .limit(1);
    return log || undefined;
  }

  async getUsageLog(id: string): Promise<UsageLog | undefined> {
    const [log] = await db.select().from(usageLogs).where(eq(usageLogs.id, id));
    return log || undefined;
  }

  async createUsageLog(log: InsertUsageLog): Promise<UsageLog> {
    const [newLog] = await db.insert(usageLogs).values(log).returning();
    return newLog;
  }

  async completeUsageLog(id: string, endTime: Date): Promise<UsageLog | undefined> {
    const [log] = await db.select().from(usageLogs).where(eq(usageLogs.id, id));
    if (!log) return undefined;

    const startTime = new Date(log.startTime);
    const duration = Math.floor((endTime.getTime() - startTime.getTime()) / 1000 / 60); // minutes

    const [updated] = await db
      .update(usageLogs)
      .set({ endTime, duration })
      .where(eq(usageLogs.id, id))
      .returning();
    return updated || undefined;
  }

  // Reports
  async getAllReports(): Promise<Report[]> {
    return await db.select().from(reports).orderBy(desc(reports.createdAt));
  }

  async getReport(id: string): Promise<Report | undefined> {
    const [report] = await db.select().from(reports).where(eq(reports.id, id));
    return report || undefined;
  }

  async createReport(report: InsertReport): Promise<Report> {
    const [newReport] = await db.insert(reports).values(report).returning();
    return newReport;
  }

  // Stats
  async getQuickStats(): Promise<any> {
    const [totalResources] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(resources);

    const [availableResources] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(resources)
      .where(eq(resources.status, "available"));

    const now = new Date();
    const [activeBookingsCount] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(bookings)
      .where(
        and(
          gte(bookings.endTime, now),
          eq(bookings.status, "confirmed")
        )
      );

    return {
      totalResources: totalResources.count,
      availableResources: availableResources.count,
      activeBookings: activeBookingsCount.count,
    };
  }
}

export const storage = new DatabaseStorage();
