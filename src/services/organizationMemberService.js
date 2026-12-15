import mongoose from "mongoose";

import User from "../models/userModel.js";
import OrganizationMember from "../models/organizationMemberModel.js";

export const getOrganizationMembers = async (
  userId,
  organizationId,
  filters
) => {
  const { page = 1, limit = 10, search, role, status } = filters;

  if (!mongoose.Types.ObjectId.isValid(organizationId)) {
    const error = new Error("Invalid organization ID");
    error.statusCode = 400;
    throw error;
  }

  // Verify the requesting user's active membership
  const requester = await OrganizationMember.findOne({
    userId,
    organizationId,
    status: "active",
  }).lean();

  if (!requester) {
    const error = new Error("You are not authorized to access this organization");
    error.statusCode = 403;
    throw error;
  }

  // Restrict member listing to management roles
  if (!["owner", "admin", "manager"].includes(requester.role)) {
    const error = new Error("You do not have permission to view organization members");
    error.statusCode = 403;
    throw error;
  }

  const query = { organizationId };

  if (role) {
    query.role = role;
  }

  if (status) {
    query.status = status;
  }

  // Search users by name or email
  if (search) {
    const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    const matchingUsers = await User.find({
      $or: [
        { name: { $regex: escapedSearch, $options: "i" } },
        { email: { $regex: escapedSearch, $options: "i" } },
      ],
    }).select("_id").lean();

    const matchingUserIds = matchingUsers.map((user) => user._id);

    if (matchingUserIds.length === 0) {
      return {
        members: [],
        pagination: {
          total: 0,
          page,
          limit,
          totalPages: 0,
        },
      };
    }

    query.userId = { $in: matchingUserIds };
  }

  const skip = (page - 1) * limit;

  const [members, total] = await Promise.all([
    OrganizationMember.find(query)
      .populate({
        path: "userId",
        select: "name email status avatar",
      })
      .select("-__v")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    OrganizationMember.countDocuments(query),
  ]);

  return {
    members: members
      .filter((member) => member.userId)
      .map((member) => ({
        membershipId: member._id,
        user: member.userId,
        role: member.role,
        status: member.status,
        permissions: member.permissions,
        joinedAt: member.joinedAt,
      })),

    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};