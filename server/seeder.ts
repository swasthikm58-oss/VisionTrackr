import { db } from "./db";
import { users, rooms, resources, bookings, usageLogs } from "@shared/schema";
import bcrypt from "bcryptjs";
import { sql } from "drizzle-orm";

async function seed() {
  console.log("🌱 Starting database seeding...");

  try {
    // Clear existing data
    console.log("Clearing existing data...");
    await db.delete(usageLogs);
    await db.delete(bookings);
    await db.delete(resources);
    await db.delete(rooms);
    await db.delete(users);

    // Seed Users
    console.log("Creating users...");
    const hashedPassword = await bcrypt.hash("password123", 10);

    const [admin, teacher, student, maintenance] = await db
      .insert(users)
      .values([
        {
          username: "admin",
          email: "admin@classroom.edu",
          password: hashedPassword,
          fullName: "Admin User",
          role: "admin",
        },
        {
          username: "teacher1",
          email: "teacher@classroom.edu",
          password: hashedPassword,
          fullName: "Jane Smith",
          role: "teacher",
        },
        {
          username: "student1",
          email: "student@classroom.edu",
          password: hashedPassword,
          fullName: "John Doe",
          role: "student",
        },
        {
          username: "maintenance",
          email: "maintenance@classroom.edu",
          password: hashedPassword,
          fullName: "Maintenance Staff",
          role: "admin",
        },
      ])
      .returning();

    // Seed Rooms
    console.log("Creating rooms...");
    const [room1, room2, room3, room4] = await db
      .insert(rooms)
      .values([
        {
          name: "Science Lab A",
          building: "Main Building",
          floor: 2,
          capacity: 30,
          roomType: "lab",
          description: "Fully equipped science laboratory with modern equipment",
          imageUrl: null,
        },
        {
          name: "Computer Lab 101",
          building: "Technology Center",
          floor: 1,
          capacity: 25,
          roomType: "classroom",
          description: "Computer lab with 25 workstations",
          imageUrl: null,
        },
        {
          name: "Conference Room B",
          building: "Administration",
          floor: 3,
          capacity: 15,
          roomType: "conference",
          description: "Professional conference room with presentation equipment",
          imageUrl: null,
        },
        {
          name: "Study Room 204",
          building: "Library",
          floor: 2,
          capacity: 8,
          roomType: "study_room",
          description: "Quiet study space for small groups",
          imageUrl: null,
        },
      ])
      .returning();

    // Seed Resources
    console.log("Creating resources...");
    const resourcesData = await db
      .insert(resources)
      .values([
        {
          name: "Main Projector - Lab A",
          type: "projector",
          roomId: room1.id,
          status: "available",
          serialNumber: "PROJ-2024-001",
          description: "4K HD projector with wireless connectivity",
          imageUrl: null,
          quantity: 1,
        },
        {
          name: "Student Laptops",
          type: "laptop",
          roomId: room2.id,
          status: "available",
          serialNumber: "LAP-2024-POOL",
          description: "Dell laptops for student use",
          imageUrl: null,
          quantity: 25,
        },
        {
          name: "Interactive Whiteboard",
          type: "whiteboard",
          roomId: room3.id,
          status: "available",
          serialNumber: "WB-2024-003",
          description: "Smart interactive whiteboard with touch capabilities",
          imageUrl: null,
          quantity: 1,
        },
        {
          name: "Microscope Set",
          type: "lab_equipment",
          roomId: room1.id,
          status: "available",
          serialNumber: "MICRO-2024-SET1",
          description: "Professional microscopes for lab experiments",
          imageUrl: null,
          quantity: 15,
        },
        {
          name: "iPad Pro Tablets",
          type: "tablet",
          roomId: room4.id,
          status: "available",
          serialNumber: "TAB-2024-005",
          description: "iPad Pro tablets for digital learning",
          imageUrl: null,
          quantity: 10,
        },
        {
          name: "Conference Room Equipment",
          type: "projector",
          roomId: room3.id,
          status: "in_use",
          serialNumber: "PROJ-2024-006",
          description: "Conference projector with video conferencing support",
          imageUrl: null,
          quantity: 1,
        },
        {
          name: "Lab Workstation",
          type: "laptop",
          roomId: room1.id,
          status: "booked",
          serialNumber: "LAP-2024-007",
          description: "High-performance laptop for lab simulations",
          imageUrl: null,
          quantity: 1,
        },
        {
          name: "Digital Whiteboard - Study",
          type: "whiteboard",
          roomId: room4.id,
          status: "available",
          serialNumber: "WB-2024-008",
          description: "Portable digital whiteboard",
          imageUrl: null,
          quantity: 1,
        },
      ])
      .returning();

    // Seed Bookings
    console.log("Creating bookings...");
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const nextWeek = new Date(now);
    nextWeek.setDate(nextWeek.getDate() + 7);

    await db.insert(bookings).values([
      {
        userId: teacher.id,
        resourceId: resourcesData[0].id,
        roomId: room1.id,
        startTime: tomorrow,
        endTime: new Date(tomorrow.getTime() + 2 * 60 * 60 * 1000), // 2 hours
        purpose: "Biology Class Presentation",
        status: "confirmed",
        notes: "Will need the projector for microscope demonstrations",
      },
      {
        userId: student.id,
        resourceId: resourcesData[4].id,
        roomId: room4.id,
        startTime: new Date(tomorrow.getTime() + 3 * 60 * 60 * 1000),
        endTime: new Date(tomorrow.getTime() + 4 * 60 * 60 * 1000), // 1 hour
        purpose: "Group Study Session",
        status: "confirmed",
        notes: "Team project work",
      },
      {
        userId: teacher.id,
        resourceId: resourcesData[1].id,
        roomId: room2.id,
        startTime: nextWeek,
        endTime: new Date(nextWeek.getTime() + 1.5 * 60 * 60 * 1000), // 1.5 hours
        purpose: "Programming Workshop",
        status: "confirmed",
        notes: null,
      },
    ]);

    // Seed Usage Logs
    console.log("Creating usage logs...");
    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);

    await db.insert(usageLogs).values([
      {
        resourceId: resourcesData[0].id,
        userId: teacher.id,
        bookingId: null,
        startTime: new Date(yesterday.getTime()),
        endTime: new Date(yesterday.getTime() + 90 * 60 * 1000), // 90 minutes
        duration: 90,
        detectedByCV: false,
        notes: "Chemistry class demonstration",
      },
      {
        resourceId: resourcesData[1].id,
        userId: student.id,
        bookingId: null,
        startTime: new Date(yesterday.getTime() + 3 * 60 * 60 * 1000),
        endTime: new Date(yesterday.getTime() + 4 * 60 * 60 * 1000), // 60 minutes
        duration: 60,
        detectedByCV: false,
        notes: "Python programming assignment",
      },
    ]);

    console.log("✅ Database seeding completed successfully!");
    console.log("\nTest Accounts:");
    console.log("Admin - Email: admin@classroom.edu, Password: password123");
    console.log("Teacher - Email: teacher@classroom.edu, Password: password123");
    console.log("Student - Email: student@classroom.edu, Password: password123");
  } catch (error) {
    console.error("❌ Error seeding database:", error);
    throw error;
  }
}

seed()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
