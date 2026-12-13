const { ObjectId } = require("mongodb");
const {
  createNote,
  findNotesByOwner,
  findNoteById,
  updateNoteById,
  deleteNoteById,
} = require("../models/noteModel");
const appEvents = require("../events/eventEmitter");

/**
 * Format a MongoDB note document for consistent JSON responses.
 */
function formatNote(note) {
  return {
    id: note._id.toString(),
    title: note.title,
    content: note.content,
    owner: note.owner.toString(),
    createdAt: note.createdAt,
    updatedAt: note.updatedAt,
  };
}

/**
 * Shared helper to validate a note ID, check existence, and verify ownership.
 * Sends the appropriate HTTP error response and returns null if checks fail.
 */
async function findOwnedNoteOrFail(req, res) {
  const { id } = req.params;

  if (!ObjectId.isValid(id)) {
    res.status(400).json({ message: "Invalid note ID format." });
    return null;
  }

  const note = await findNoteById(id);
  if (!note) {
    res.status(404).json({ message: "Note not found." });
    return null;
  }

  // Ensure users can only access or modify their own notes
  if (note.owner.toString() !== req.user.id) {
    res.status(403).json({
      message: "Forbidden. You do not have access to this note.",
    });
    return null;
  }

  return note;
}

/**
 * GET /api/notes
 * Retrieve all notes belonging to the logged-in user.
 */
async function getAllNotes(req, res) {
  try {
    const notes = await findNotesByOwner(req.user.id);
    return res.status(200).json({
      count: notes.length,
      notes: notes.map(formatNote),
    });
  } catch (error) {
    console.error("Get notes error:", error.message);
    return res.status(500).json({
      message: "Internal server error while retrieving notes.",
    });
  }
}

/**
 * POST /api/notes
 * Create a new note owned by the logged-in user.
 */
async function createNewNote(req, res) {
  try {
    const { title, content } = req.body;

    if (
      typeof title !== "string" ||
      !title.trim() ||
      typeof content !== "string" ||
      !content.trim()
    ) {
      return res.status(400).json({
        message: "Both title and content are required.",
      });
    }

    const note = await createNote({
      title: title.trim(),
      content: content.trim(),
      ownerId: req.user.id,
    });

    appEvents.emit("noteCreated", {
      noteId: note._id.toString(),
      title: note.title,
      ownerId: req.user.id,
    });

    return res.status(201).json({
      message: "Note created successfully",
      note: formatNote(note),
    });
  } catch (error) {
    console.error("Create note error:", error.message);
    return res.status(500).json({
      message: "Internal server error while creating note.",
    });
  }
}

/**
 * GET /api/notes/:id
 * Retrieve a single note owned by the logged-in user.
 */
async function getSingleNote(req, res) {
  try {
    const note = await findOwnedNoteOrFail(req, res);
    if (!note) return;

    return res.status(200).json({
      note: formatNote(note),
    });
  } catch (error) {
    console.error("Get single note error:", error.message);
    return res.status(500).json({
      message: "Internal server error while retrieving note.",
    });
  }
}

/**
 * PUT /api/notes/:id
 * Update an existing note owned by the logged-in user.
 */
async function updateNote(req, res) {
  try {
    const existingNote = await findOwnedNoteOrFail(req, res);
    if (!existingNote) return;

    const { title, content } = req.body;
    const updates = {};

    if (title !== undefined) {
      if (typeof title !== "string" || !title.trim()) {
        return res.status(400).json({
          message: "Title must be a non-empty string.",
        });
      }
      updates.title = title.trim();
    }

    if (content !== undefined) {
      if (typeof content !== "string" || !content.trim()) {
        return res.status(400).json({
          message: "Content must be a non-empty string.",
        });
      }
      updates.content = content.trim();
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        message: "Provide at least title or content to update.",
      });
    }

    const updatedNote = await updateNoteById(req.params.id, updates);

    appEvents.emit("noteUpdated", {
      noteId: updatedNote._id.toString(),
      ownerId: req.user.id,
    });

    return res.status(200).json({
      message: "Note updated successfully",
      note: formatNote(updatedNote),
    });
  } catch (error) {
    console.error("Update note error:", error.message);
    return res.status(500).json({
      message: "Internal server error while updating note.",
    });
  }
}

/**
 * DELETE /api/notes/:id
 * Delete a note owned by the logged-in user.
 */
async function deleteNote(req, res) {
  try {
    const existingNote = await findOwnedNoteOrFail(req, res);
    if (!existingNote) return;

    await deleteNoteById(req.params.id);

    appEvents.emit("noteDeleted", {
      noteId: req.params.id,
      ownerId: req.user.id,
    });

    return res.status(200).json({
      message: "Note deleted successfully",
    });
  } catch (error) {
    console.error("Delete note error:", error.message);
    return res.status(500).json({
      message: "Internal server error while deleting note.",
    });
  }
}

module.exports = {
  getAllNotes,
  createNewNote,
  getSingleNote,
  updateNote,
  deleteNote,
};
