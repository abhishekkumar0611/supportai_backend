import crypto from "crypto";
import mongoose from "mongoose";

import Organization from "../models/organizationModel.js";
import OrganizationMember from "../models/organizationMemberModel.js";
import OrganizationInvitation from "../models/organizationInvitationModel.js";
import User from "../models/userModel.js";
import env from "../config/env.js";

const createError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

export const inviteOrganizationMember = async (
  userId,
  organizationId,
  { email, role }
) => {
  if (!mongoose.Types.ObjectId.isValid(organizationId)) {
    throw createError("Invalid organization ID", 400);
  }

  // Verify requester membership
  const requester = await OrganizationMember.findOne({
    userId,
    organizationId,
    status: "active",
  }).lean();

  if (!requester) {
    throw createError("Organization access denied", 403);
  }

  if (!["owner", "admin"].includes(requester.role)) {
    throw createError("You cannot invite members", 403);
  }

  if (requester.role === "admin" && role === "admin") {
    throw createError("Only owners can invite admins", 403);
  }

  const organization = await Organization.findOne({
    _id: organizationId,
    status: "active",
  }).lean();

  if (!organization) {
    throw createError("Organization not found", 404);
  }

  // Check whether the user is already a member
  const existingUser = await User.findOne({ email })
    .select("_id")
    .lean();

  if (existingUser) {
    const existingMember = await OrganizationMember.findOne({
      organizationId,
      userId: existingUser._id,
    }).lean();

    if (existingMember) {
      throw createError("User already belongs to this organization", 409);
    }
  }

  // Mark expired invitations before creating a new one
  await OrganizationInvitation.updateMany(
    {
      organizationId,
      email,
      status: "pending",
      expiresAt: { $lte: new Date() },
    },
    { $set: { status: "expired" } }
  );

  const pendingInvitation = await OrganizationInvitation.findOne({
    organizationId,
    email,
    status: "pending",
  }).lean();

  if (pendingInvitation) {
    throw createError("Invitation already sent", 409);
  }

  const token = crypto.randomBytes(32).toString("hex");

  const tokenHash = crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");

  const expiresAt = new Date(
    Date.now() + 48 * 60 * 60 * 1000
  );

  let invitation;

  try {
    invitation = await OrganizationInvitation.create({
      organizationId,
      invitedBy: userId,
      email,
      role,
      tokenHash,
      expiresAt,
    });
  } catch (error) {
    if (error.code === 11000) {
      throw createError("Invitation already exists", 409);
    }

    throw error;
  }

  return {
    id: invitation._id,
    email: invitation.email,
    role: invitation.role,
    status: invitation.status,
    expiresAt: invitation.expiresAt,
    invitationLink:
      `${env.CLIENT_URL}/invitations/accept?token=${token}`,
  };
};


export const acceptOrganizationInvitation = async (
  userId,
  token
) => {
  const tokenHash = crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");

  const session = await mongoose.startSession();

  try {
    let result;

    await session.withTransaction(async () => {
      const invitation = await OrganizationInvitation.findOne({
        tokenHash,
        status: "pending",
        expiresAt: { $gt: new Date() },
      }).session(session);

      if (!invitation) {
        throw createError(
          "Invalid or expired invitation",
          400
        );
      }

      const user = await User.findById(userId)
        .session(session)
        .lean();

      if (!user || user.status !== "active") {
        throw createError("User not found or inactive", 404);
      }

      if (
        user.email.toLowerCase() !==
        invitation.email.toLowerCase()
      ) {
        throw createError(
          "Invitation belongs to another email",
          403
        );
      }

      const organization = await Organization.findOne({
        _id: invitation.organizationId,
        status: "active",
      })
        .session(session)
        .lean();

      if (!organization) {
        throw createError("Organization not found", 404);
      }

      const existingMember = await OrganizationMember.findOne({
        organizationId: invitation.organizationId,
        userId,
      })
        .session(session)
        .lean();

      if (existingMember) {
        throw createError(
          "User already belongs to this organization",
          409
        );
      }

      const [member] = await OrganizationMember.create(
        [{
          organizationId: invitation.organizationId,
          userId,
          role: invitation.role,
          status: "active",
          joinedAt: new Date(),
        }],
        { session }
      );

      invitation.status = "accepted";
      await invitation.save({ session });

      result = {
        membershipId: member._id,
        organizationId: organization._id,
        organizationName: organization.name,
        role: member.role,
        status: member.status,
      };
    });

    return result;
  } catch (error) {
    if (error.code === 11000) {
      throw createError("Membership already exists", 409);
    }

    throw error;
  } finally {
    await session.endSession();
  }
};

const authorizeInvitationManager = async (userId, organizationId) => {
  if (!mongoose.Types.ObjectId.isValid(organizationId)) {
    throw createError("Invalid organization ID", 400);
  }

  const member = await OrganizationMember.findOne({
    userId,
    organizationId,
    status: "active",
  }).lean();

  if (!member || !["owner", "admin"].includes(member.role)) {
    throw createError("Permission denied", 403);
  }

  const organization = await Organization.exists({
    _id: organizationId,
    status: "active",
  });

  if (!organization) {
    throw createError("Organization not found", 404);
  }

  return member;
};

export const rejectOrganizationInvitation = async (userId, token) => {
  const tokenHash = crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");

  const user = await User.findOne({
    _id: userId,
    status: "active",
  }).select("email").lean();

  if (!user) {
    throw createError("User not found or inactive", 404);
  }

  const invitation = await OrganizationInvitation.findOneAndUpdate(
    {
      tokenHash,
      email: user.email.toLowerCase(),
      status: "pending",
      expiresAt: { $gt: new Date() },
    },
    {
      $set: { status: "rejected" },
    },
    { new: true }
  ).select("-tokenHash").lean();

  if (!invitation) {
    throw createError("Invalid, expired or unavailable invitation", 400);
  }

  return {
    id: invitation._id,
    organizationId: invitation.organizationId,
    status: invitation.status,
  };
};

export const listOrganizationInvitations = async (
  userId,
  organizationId,
  filters
) => {
  await authorizeInvitationManager(userId, organizationId);

  const { page = 1, limit = 10, status } = filters;

  // Mark expired invitations before filtering.
  await OrganizationInvitation.updateMany(
    {
      organizationId,
      status: "pending",
      expiresAt: { $lte: new Date() },
    },
    { $set: { status: "expired" } }
  );

  const query = { organizationId };

  if (status) {
    query.status = status;
  }

  const [invitations, total] = await Promise.all([
    OrganizationInvitation.find(query)
      .select("-tokenHash -__v")
      .sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),

    OrganizationInvitation.countDocuments(query),
  ]);

  return {
    invitations,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

export const revokeOrganizationInvitation = async (
  userId,
  organizationId,
  invitationId
) => {
  const requester = await authorizeInvitationManager(
    userId,
    organizationId
  );

  if (!mongoose.Types.ObjectId.isValid(invitationId)) {
    throw createError("Invalid invitation ID", 400);
  }

  const query = {
    _id: invitationId,
    organizationId,
    status: "pending",
    expiresAt: { $gt: new Date() },
  };

  // Admins cannot revoke invitations for admin roles.
  if (requester.role === "admin") {
    query.role = { $in: ["manager", "agent"] };
  }

  const invitation = await OrganizationInvitation.findOneAndUpdate(
    query,
    { $set: { status: "revoked" } },
    { new: true }
  ).select("-tokenHash").lean();

  if (!invitation) {
    throw createError("Invitation unavailable or permission denied", 404);
  }

  return {
    id: invitation._id,
    status: invitation.status,
  };
};