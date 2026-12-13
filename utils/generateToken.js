const jwt = require("jsonwebtoken");

/**
 * Generate a signed JSON Web Token containing the user's ID, username, email, and role.
 */
function generateToken(user) {
  const payload = {
    id: user._id.toString(),
    username: user.username,
    email: user.email,
    role: user.role,
  };

  const expiresIn = process.env.JWT_EXPIRES_IN || "1d";

  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn });
}

module.exports = generateToken;
