const { ObjectId } = require("mongodb");
const { getDB } = require("../config/db");

const COLLECTION_NAME = "notes";

function getNotesCollection() {
  return getDB().collection(COLLECTION_NAME);
}

/**
 * Create a new note document linked to its owner's ObjectId.
 */
async function createNote({ title, content, ownerId }) {
  const notes = getNotesCollection();
  const now = new Date();

  const newNote = {
    title,
    content,
    owner: new ObjectId(ownerId),
    createdAt: now,
    updatedAt: now,
  };

  const result = await notes.insertOne(newNote);
  return {
    _id: result.insertedId,
    ...newNote,
  };
}

/**
 * Retrieve all notes belonging to a specific user, newest first.
 */
async function findNotesByOwner(ownerId) {
  const notes = getNotesCollection();
  return notes
    .find({ owner: new ObjectId(ownerId) })
    .sort({ createdAt: -1 })
    .toArray();
}

/**
 * Find a single note by its ObjectId string.
 */
async function findNoteById(noteId) {
  if (!ObjectId.isValid(noteId)) {
    return null;
  }

  const notes = getNotesCollection();
  return notes.findOne({ _id: new ObjectId(noteId) });
}

/**
 * Update a note's title and/or content and refresh updatedAt.
 */
async function updateNoteById(noteId, updates) {
  const notes = getNotesCollection();
  const updateFields = {
    ...updates,
    updatedAt: new Date(),
  };

  const updatedNote = await notes.findOneAndUpdate(
    { _id: new ObjectId(noteId) },
    { $set: updateFields },
    { returnDocument: "after" }
  );

  return updatedNote;
}

/**
 * Delete a note by its ObjectId string.
 */
async function deleteNoteById(noteId) {
  const notes = getNotesCollection();
  return notes.deleteOne({ _id: new ObjectId(noteId) });
}

module.exports = {
  createNote,
  findNotesByOwner,
  findNoteById,
  updateNoteById,
  deleteNoteById,
};
