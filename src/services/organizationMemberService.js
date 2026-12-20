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




export const updateMemberRoleService = async ({
  organizationId,
  memberId,
  requesterId,
  role,
}) => {
  const fail = (message, statusCode) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    throw error;
  };

  const requester = await OrganizationMember.findOne({
    organizationId,
    userId: requesterId,
    status: "active",
  });

  if (!requester) {
    fail("Organization access denied", 403);
  }

  if (!["owner", "admin"].includes(requester.role)) {
    fail("Insufficient permissions", 403);
  }

  const member = await OrganizationMember.findOne({
    _id: memberId,
    organizationId,
    status: "active",
  });

  if (!member) {
    fail("Member not found", 404);
  }

  if (member.role === "owner") {
    fail("Owner role cannot be changed", 403);
  }

  if (member.userId.toString() === requesterId.toString()) {
    fail("You cannot change your own role", 403);
  }

  if (!["admin", "manager", "agent"].includes(role)) {
    fail("Invalid role", 400);
  }

  if (
    requester.role === "admin" &&
    (member.role === "admin" || role === "admin")
  ) {
    fail("Only owner can manage admin roles", 403);
  }

  const updatedMember = await OrganizationMember.findOneAndUpdate(
    {
      _id: memberId,
      organizationId,
      status: "active",
      role: member.role,
    },
    {
      $set: { role },
    },
    {
      new: true,
      runValidators: true,
    }
  );

  if (!updatedMember) {
    fail("Member changed. Please retry.", 409);
  }

  return updatedMember;
};

export const removeMemberService = async ({
  organizationId,
  memberId,
  requesterId,
}) => {
  const fail = (message, statusCode) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    throw error;
  };

  const requester = await OrganizationMember.findOne({
    organizationId,
    userId: requesterId,
    status: "active",
  });

  if (!requester || !["owner", "admin"].includes(requester.role)) {
    fail("Permission denied", 403);
  }

  const member = await OrganizationMember.findOne({
    _id: memberId,
    organizationId,
    status: "active",
  });

  if (!member) {
    fail("Member not found", 404);
  }

  if (member.role === "owner") {
    fail("Cannot remove organization owner", 403);
  }

  if (member.userId.toString() === requesterId.toString()) {
    fail("Cannot remove yourself", 403);
  }

  if (requester.role === "admin" && member.role === "admin") {
    fail("Admin cannot remove another admin", 403);
  }

  const removed = await OrganizationMember.findOneAndUpdate(
    {
      _id: memberId,
      organizationId,
      status: "active",
      role: member.role,
    },
    { $set: { status: "removed" } },
    { new: true, runValidators: true }
  );

  if (!removed) {
    fail("Member changed. Please retry.", 409);
  }

  return removed;
};


export const assignTicketService = async ({
  organizationId,
  ticketId,
  assignedTo,
}) => {
  const member = await OrganizationMember.findOne({
    organizationId,
    userId: assignedTo,
    status: "active",
  });

  if (!member) {
    const error = new Error(
      "Assigned user is not an active member"
    );

    error.statusCode = 400;
    throw error;
  }

  const ticket = await Ticket.findOneAndUpdate(
    {
      _id: ticketId,
      organizationId,
    },
    {
      $set: { assignedTo },
    },
    {
      new: true,
      runValidators: true,
    }
  );

  if (!ticket) {
    const error = new Error("Ticket not found");
    error.statusCode = 404;
    throw error;
  }

  return ticket;
};