/**
 * Middleware factory for Role-Based Access Control (RBAC).
 * Allows access only if req.user.role matches one of the allowed roles.
 */
function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        message: "Forbidden. You do not have permission to access this resource.",
      });
    }

    return next();
  };
}

module.exports = authorizeRoles;
