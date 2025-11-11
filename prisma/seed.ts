import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Start seeding...");

  // Hash passwords
  const hashedPassword = await bcrypt.hash("password123", 10);
  const hashedAdminPassword = await bcrypt.hash("admin123", 10);

  // Create regular user
  const user = await prisma.user.upsert({
    where: { email: "user@example.com" },
    update: {},
    create: {
      email: "user@example.com",
      name: "Test User",
      password: hashedPassword,
      role: "USER",
    },
  });

  console.log("Created user:", { email: user.email, name: user.name });

  // Create admin user
  const admin = await prisma.user.upsert({
    where: { email: "admin@example.com" },
    update: {},
    create: {
      email: "admin@example.com",
      name: "Admin User",
      password: hashedAdminPassword,
      role: "ADMIN",
    },
  });

  console.log("Created admin:", { email: admin.email, name: admin.name });

  // Create some sample tasks for the regular user
  await prisma.task.createMany({
    data: [
      {
        userId: user.id,
        title: "Sample Task 1",
        description: "This is a sample task",
        status: "TODO",
      },
      {
        userId: user.id,
        title: "Sample Task 2",
        description: "This task is in progress",
        status: "IN_PROGRESS",
      },
      {
        userId: user.id,
        title: "Sample Task 3",
        description: "This task is completed",
        status: "DONE",
      },
    ],
  });

  console.log("Created sample tasks");

  console.log("\n=== Mock Credentials ===");
  console.log("\nRegular User:");
  console.log("  Email: user@example.com");
  console.log("  Password: password123");
  console.log("\nAdmin User:");
  console.log("  Email: admin@example.com");
  console.log("  Password: admin123");
  console.log("========================\n");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
