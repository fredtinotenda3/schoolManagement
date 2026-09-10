/**
 * Create or reset the Super Admin account.
 *
 * This is the documented, repeatable way to get into a fresh (or "I forgot
 * the password") environment. It does NOT touch any other data.
 *
 * Usage:
 *   npm run create-super-admin
 *
 * Configure the account via environment variables (see .env.example):
 *   SUPER_ADMIN_USERNAME   (default: "superadmin")
 *   SUPER_ADMIN_EMAIL      (optional but recommended)
 *   SUPER_ADMIN_PASSWORD   (required - min 8 chars, Clerk enforces its own
 *                           password strength rules on top of this)
 *   SUPER_ADMIN_FIRST_NAME (default: "Super")
 *   SUPER_ADMIN_LAST_NAME  (default: "Admin")
 *
 * Safe to re-run: if a Clerk user with the given username already exists,
 * this UPDATES its password/metadata instead of creating a duplicate, and
 * upserts the matching Admin row in Postgres. No plaintext password is
 * ever written to the database - Clerk owns credential storage and
 * hashing; Postgres only stores the id/username pointer.
 */
import "dotenv/config";
import { clerkClient } from "@clerk/clerk-sdk-node";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const username = process.env.SUPER_ADMIN_USERNAME || "superadmin";
  const email = process.env.SUPER_ADMIN_EMAIL;
  const password = process.env.SUPER_ADMIN_PASSWORD;
  const firstName = process.env.SUPER_ADMIN_FIRST_NAME || "Super";
  const lastName = process.env.SUPER_ADMIN_LAST_NAME || "Admin";

  if (!process.env.CLERK_SECRET_KEY) {
    throw new Error(
      "CLERK_SECRET_KEY is not set. Add it to your .env file before running this script."
    );
  }
  if (!password || password.length < 8) {
    throw new Error(
      "SUPER_ADMIN_PASSWORD is required and must be at least 8 characters. Set it in your .env file (do not commit it)."
    );
  }

  console.log(`Looking for an existing Clerk user "${username}"...`);
  const existing = await clerkClient.users.getUserList({
    username: [username],
  });

  let clerkUserId: string;

  if (existing.length > 0) {
    clerkUserId = existing[0].id;
    console.log(`Found existing user (${clerkUserId}). Resetting password and role...`);
    await clerkClient.users.updateUser(clerkUserId, {
      password,
      firstName,
      lastName,
      publicMetadata: { role: "admin" },
    });
  } else {
    console.log("No existing user found. Creating a new Super Admin...");
    const user = await clerkClient.users.createUser({
      username,
      password,
      firstName,
      lastName,
      ...(email ? { emailAddress: [email] } : {}),
      publicMetadata: { role: "admin" },
    });
    clerkUserId = user.id;
  }

  await prisma.admin.upsert({
    where: { id: clerkUserId },
    update: { username },
    create: { id: clerkUserId, username },
  });

  console.log("\n✅ Super Admin is ready.");
  console.log(`   Username: ${username}`);
  console.log(`   Clerk user id: ${clerkUserId}`);
  console.log(
    "   Password: (as set in SUPER_ADMIN_PASSWORD - not printed here)"
  );
  console.log("\nSign in at the app's root URL with the username/password above.");
}

main()
  .catch((err) => {
    console.error("\n❌ Failed to create/reset the Super Admin:");
    console.error(err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
