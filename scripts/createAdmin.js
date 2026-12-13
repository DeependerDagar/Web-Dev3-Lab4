/**
 * Safe development-only script to create an initial admin user.
 * Usage:
 *   node scripts/createAdmin.js <username> <email> <password>
 * Or set ADMIN_USERNAME, ADMIN_EMAIL, ADMIN_PASSWORD in .env.
 */
require("dotenv").config();
const bcrypt = require("bcrypt");
const { connectDB, closeDB } = require("../config/db");
const { createUser, findUserByEmail } = require("../models/userModel");

async function createInitialAdmin() {
  if (process.env.NODE_ENV === "production") {
    console.error("Refusing to run createAdmin script in production mode.");
    process.exit(1);
  }

  const username = process.argv[2] || process.env.ADMIN_USERNAME;
  const email = process.argv[3] || process.env.ADMIN_EMAIL;
  const password = process.argv[4] || process.env.ADMIN_PASSWORD;

  if (!username || !email || !password) {
    console.error(
      "Usage: node scripts/createAdmin.js <username> <email> <password>"
    );
    process.exit(1);
  }

  if (password.length < 6) {
    console.error("Admin password must be at least 6 characters long.");
    process.exit(1);
  }

  try {
    await connectDB();

    const cleanEmail = email.trim().toLowerCase();
    const existingUser = await findUserByEmail(cleanEmail);

    if (existingUser) {
      console.log(`User with email ${cleanEmail} already exists.`);
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const adminUser = await createUser({
      username: username.trim(),
      email: cleanEmail,
      password: hashedPassword,
      role: "admin",
    });

    console.log("Initial admin user created successfully:");
    console.log({
      id: adminUser._id.toString(),
      username: adminUser.username,
      email: adminUser.email,
      role: adminUser.role,
    });
  } catch (error) {
    console.error("Failed to create initial admin:", error.message);
    process.exitCode = 1;
  } finally {
    await closeDB();
  }
}

createInitialAdmin();
