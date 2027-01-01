import mongoose from 'mongoose';

import Organization from "../models/organizationModel.js";
import OrganizationMember from "../models/organizationMemberModel.js";

export const createOrganization = async (userId, data) => {
  const session = await mongoose.startSession();

  try {
    let result;

    await session.withTransaction(async () => {
      const slug = generateOrganizationSlug(data.name);

      const [organization] = await Organization.create(
        [
          {
            name: data.name,
            slug,
            email: data.email,
            ownerId: userId,
            website: data.website,
            industry: data.industry,
            plan: "free",
            status: "active",
          },
        ],
        { session }
      );

      const [membership] = await OrganizationMember.create(
        [
          {
            organizationId: organization._id,
            userId,
            role: "owner",
            status: "active",
            permissions: [],
          },
        ],
        { session }
      );

      result = {
        membershipId: membership._id,
        organization: organization.toObject(),
        role: membership.role,
        permissions: membership.permissions,
        joinedAt: membership.joinedAt,
      };
    });

    return result;
  } catch (error) {
    if (error.code === 11000) {
      const duplicateError = new Error(
        "Organization already exists. Please try again."
      );

      duplicateError.statusCode = 409;
      throw duplicateError;
    }

    throw error;
  } finally {
    await session.endSession();
  }
};

export const getUserOrganizations = async (userId) => {
  const memberships = await OrganizationMember.find({
    userId,
    status: "active",
  })
    .populate({
      path: "organizationId",
      select: "name slug email logo website industry plan status settings",
    })
    .sort({ createdAt: 1 })
    .lean();

  return memberships
    .filter((membership) => membership.organizationId)
    .map((membership) => ({
      membershipId: membership._id,
      organization: membership.organizationId,
      role: membership.role,
      permissions: membership.permissions,
      joinedAt: membership.joinedAt,
    }));
};


export const getOrganizationById = async (userId, organizationId) => {
  // Validate organization ID
  if (!mongoose.Types.ObjectId.isValid(organizationId)) {
    const error = new Error("Invalid organization ID");
    error.statusCode = 400;
    throw error;
  }

  // Verify active membership
  const membership = await OrganizationMember.findOne({
    userId,
    organizationId,
    status: "active",
  }).lean();

  if (!membership) {
    const error = new Error(
      "You are not authorized to access this organization"
    );

    error.statusCode = 403;
    throw error;
  }

  // Fetch organization
  const organization = await Organization.findOne({
    _id: organizationId,
    status: "active",
  })
    .select("-__v")
    .lean();

  if (!organization) {
    const error = new Error("Organization not found or inactive");
    error.statusCode = 404;
    throw error;
  }

  return {
    organization,
    membership: {
      id: membership._id,
      role: membership.role,
      permissions: membership.permissions,
      joinedAt: membership.joinedAt,
    },
  };
};



export const updateOrganization = async (
  userId,
  organizationId,
  updateData
) => {
  // Verify active membership and permission
  const membership = await OrganizationMember.findOne({
    userId,
    organizationId,
    status: "active",
  }).lean();

  if (!membership) {
    const error = new Error("You are not a member of this organization");
    error.statusCode = 403;
    throw error;
  }

  // Only owners and admins can update organization details
  if (!["owner", "admin"].includes(membership.role)) {
    const error = new Error(
      "You do not have permission to update this organization"
    );
    error.statusCode = 403;
    throw error;
  }

  const organization = await Organization.findOne({
    _id: organizationId,
    status: "active",
  });

  if (!organization) {
    const error = new Error("Organization not found or inactive");
    error.statusCode = 404;
    throw error;
  }

  // Update only explicitly allowed fields
  const allowedFields = ["name", "website", "logo", "industry"];

  for (const field of allowedFields) {
    if (updateData[field] !== undefined) {
      organization[field] = updateData[field];
    }
  }

  // Merge settings rather than replacing the entire settings object
  if (updateData.settings) {
    organization.settings = {
      ...(organization.settings?.toObject?.() ??
        organization.settings ??
        {}),
      ...updateData.settings,
    };
  }

  await organization.save();

  return organization;
};