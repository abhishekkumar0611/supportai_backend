import {
  ROLE_PERMISSIONS,
} from "../constants/rolePermission.js";

export const requirePermission = (...requiredPermissions) => {
  return (req, res, next) => {
    const member = req.organizationMember;

    if (!member) {
      return res.status(403).json({
        success: false,
        message: "Organization access required",
      });
    }

    const permissions = ROLE_PERMISSIONS[member.role] || [];

    const hasPermission = requiredPermissions.every(
      (permission) => permissions.includes(permission)
    );

    if (!hasPermission) {
      return res.status(403).json({
        success: false,
        message: "Permission denied",
      });
    }

    next();
  };
};