const express = require("express");
const authenticateToken = require("../middleware/authMiddleware");
const {
  getAllNotes,
  createNewNote,
  getSingleNote,
  updateNote,
  deleteNote,
} = require("../controllers/noteController");

const router = express.Router();

// Protect all note routes with JWT authentication
router.use(authenticateToken);

router.get("/", getAllNotes);
router.post("/", createNewNote);
router.get("/:id", getSingleNote);
router.put("/:id", updateNote);
router.delete("/:id", deleteNote);

module.exports = router;
