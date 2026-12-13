require("dotenv").config();

const http = require("http");
const express = require("express");
const { Server } = require("socket.io");

const { connectDB, closeDB } = require("./config/db");
// Load EventEmitter listeners on startup
require("./events/eventEmitter");

const authRoutes = require("./routes/authRoutes");
const noteRoutes = require("./routes/noteRoutes");
const adminRoutes = require("./routes/adminRoutes");
const initializeChatSocket = require("./sockets/chatSocket");

/**
 * Validate required environment variables before starting the server.
 */
function validateEnv() {
  const requiredVars = ["MONGODB_URI", "JWT_SECRET"];
  const missingVars = requiredVars.filter((name) => !process.env[name]);

  if (missingVars.length > 0) {
    console.error(
      `Missing required environment variables: ${missingVars.join(", ")}`
    );
    console.error("Copy .env.example to .env and fill in the required values.");
    process.exit(1);
  }

  if (process.env.JWT_SECRET === "replace_with_a_long_random_secret") {
    console.warn(
      "WARNING: You are using the placeholder JWT_SECRET from .env.example. Change it to a strong random secret."
    );
  }
}

validateEnv();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

// Parse incoming JSON request bodies
app.use(express.json());

// Basic health check route
app.get("/", (req, res) => {
  res.status(200).json({
    message: "Lab 4 - Secure Connect and Communication Platform API is running",
  });
});

// Mount API routes
app.use("/api/auth", authRoutes);
app.use("/api/notes", noteRoutes);
app.use("/api/admin", adminRoutes);

// Handle unknown routes
app.use((req, res) => {
  res.status(404).json({
    message: `Route ${req.method} ${req.originalUrl} not found.`,
  });
});

// Handle malformed JSON and unexpected Express errors
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({ message: "Invalid JSON payload." });
  }

  console.error("Unhandled server error:", err.message);
  return res.status(500).json({ message: "Internal server error." });
});

// Initialize Socket.IO real-time communication
initializeChatSocket(io);

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await connectDB();
    server.listen(PORT, () => {
      console.log(`Server is running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
}

// Graceful shutdown
async function shutdown(signal) {
  console.log(`\nReceived ${signal}. Shutting down gracefully...`);
  server.close(async () => {
    await closeDB();
    process.exit(0);
  });
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

startServer();
