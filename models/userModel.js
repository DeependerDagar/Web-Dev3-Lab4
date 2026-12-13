const { ObjectId } = require("mongodb");
const { getDB } = require("../config/db");

const COLLECTION_NAME = "users";

function getUsersCollection() {
  return getDB().collection(COLLECTION_NAME);
}

/**
 * Insert a new user document into the users collection.
 */
async function createUser({ username, email, password, role = "user" }) {
  const users = getUsersCollection();

  const newUser = {
    username,
    email,
    password,
    role,
    createdAt: new Date(),
  };

  const result = await users.insertOne(newUser);
  return {
    _id: result.insertedId,
    ...newUser,
  };
}

/**
 * Find a single user by their email address.
 */
async function findUserByEmail(email) {
  const users = getUsersCollection();
  return users.findOne({ email });
}

/**
 * Find a single user by their ObjectId string (excluding password hash).
 */
async function findUserById(userId) {
  if (!ObjectId.isValid(userId)) {
    return null;
  }

  const users = getUsersCollection();
  return users.findOne(
    { _id: new ObjectId(userId) },
    { projection: { password: 0 } }
  );
}

module.exports = {
  createUser,
  findUserByEmail,
  findUserById,
};
