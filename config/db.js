const { MongoClient } = require("mongodb");

let client = null;
let db = null;

/**
 * Connect to MongoDB using the native MongoDB Node.js driver
 * and create required indexes on the collections.
 */
async function connectDB() {
  if (db) {
    return db;
  }

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is not defined in environment variables.");
  }

  try {
    client = new MongoClient(uri);
    await client.connect();

    // Use the database name from the connection string (defaults to "secure_connect" if omitted)
    db = client.db();

    // Ensure unique email index on the users collection
    await db.collection("users").createIndex({ email: 1 }, { unique: true });

    // Create index on note owner for faster per-user note queries
    await db.collection("notes").createIndex({ owner: 1 });

    console.log(`Connected to MongoDB database: ${db.databaseName}`);
    return db;
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    throw error;
  }
}

/**
 * Return the active MongoDB database instance.
 */
function getDB() {
  if (!db) {
    throw new Error("Database not initialized. Call connectDB() first.");
  }
  return db;
}

/**
 * Close the MongoDB client connection gracefully.
 */
async function closeDB() {
  if (client) {
    await client.close();
    client = null;
    db = null;
    console.log("MongoDB connection closed.");
  }
}

module.exports = {
  connectDB,
  getDB,
  closeDB,
};
