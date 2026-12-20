import OrganizationMember from "../models/organizationMemberModel.js";

import {
  ORGANIZATION_ROLES,
} from "../constants/roles.js";

export const authorizeRoles = (...allowedRoles) => {
  return async (req, res, next) => {
    try {
      const { organizationId } = req.params;

      const member = await OrganizationMember.findOne({
        organizationId,
        userId: req.user.id,
        status: "active",
      });

      if (!member) {
        return res.status(403).json({
          success: false,
          message: "Organization access denied",
        });
      }

      if (
        !ORGANIZATION_ROLES.includes(member.role) ||
        !allowedRoles.includes(member.role)
      ) {
        return res.status(403).json({
          success: false,
          message: "Insufficient role permissions",
        });
      }

      req.organizationMember = member;

      next();
    } catch (error) {
      next(error);
    }
  };
};