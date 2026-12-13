const express = require("express");
const authenticateToken = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");
const { getDB } = require("../config/db");

const router = express.Router();

/**
 * GET /api/admin/dashboard
 * Protected route accessible only by authenticated users with role "admin".
 */
router.get(
  "/dashboard",
  authenticateToken,
  authorizeRoles("admin"),
  async (req, res) => {
    try {
      const db = getDB();
      const totalUsers = await db.collection("users").countDocuments();
      const totalNotes = await db.collection("notes").countDocuments();

      return res.status(200).json({
        message: "Welcome to the Admin Dashboard",
        admin: {
          id: req.user.id,
          username: req.user.username,
          email: req.user.email,
          role: req.user.role,
        },
        stats: {
          totalUsers,
          totalNotes,
        },
      });
    } catch (error) {
      console.error("Admin dashboard error:", error.message);
      return res.status(500).json({
        message: "Internal server error while loading admin dashboard.",
      });
    }
  }
);

module.exports = router;
