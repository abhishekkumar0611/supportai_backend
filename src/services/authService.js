
import bcrypt from "bcryptjs";
import crypto from "crypto";
import mongoose from "mongoose";

import User from "../models/userModel.js";
import Organization from "../models/organizationModel.js";
import OrganizationMember from "../models/organizationMemberModel.js";
import RefreshToken from "../models/refreshTokenModel.js";

import ApiError from "../utils/ApiError.js";
import { generateAccessToken } from "../utils/generateToken.js";
import { generateRefreshToken, hashToken } from "../utils/hashToken.js";
import { generateSlug } from "../utils/generateSlug.js";

import { ROLES } from "../constants/roles.js";

// ========================================
// CONFIGURATION
// ========================================

const SALT_ROUNDS = 12;

const REFRESH_TOKEN_DAYS = Number(
  process.env.REFRESH_TOKEN_EXPIRES_IN_DAYS || 7
);

const getRefreshTokenExpiry = () => {
  const expiry = new Date();

  expiry.setDate(expiry.getDate() + REFRESH_TOKEN_DAYS);

  return expiry;
};

// ========================================
// HELPER: CREATE REFRESH TOKEN RECORD
// ========================================

const createRefreshTokenRecord = async ({
  userId,
  familyId,
  userAgent,
  ipAddress,
  session,
}) => {
  const refreshToken = generateRefreshToken();

  const tokenHash = hashToken(refreshToken);

  await RefreshToken.create(
    [
      {
        userId,
        tokenHash,
        familyId,
        expiresAt: getRefreshTokenExpiry(),
        userAgent: userAgent || null,
        ipAddress: ipAddress || null,
      },
    ],
    session ? { session } : {}
  );

  return refreshToken;
};

// ========================================
// REGISTER USER + ORGANIZATION
// ========================================

export const registerUser = async ({
  name,
  email,
  password,
  organizationName,
}) => {
  const session = await mongoose.startSession();

  try {
    let responseData;

    await session.withTransaction(async () => {
      // Check existing user
      const existingUser = await User.findOne({ email }).session(session);

      if (existingUser) {
        throw new ApiError(409, "Email is already registered");
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

      // Create user
      const [user] = await User.create(
        [
          {
            name,
            email,
            password: hashedPassword,
          },
        ],
        { session }
      );

      // Generate unique organization slug
      const slug = generateSlug(organizationName);

      // Create organization
      const [organization] = await Organization.create(
        [
          {
            name: organizationName,
            slug,
            ownerId: user._id,
            email,
          },
        ],
        { session }
      );

      // Create organization owner membership
      await OrganizationMember.create(
        [
          {
            organizationId: organization._id,
            userId: user._id,
            role: ROLES.OWNER,
            status: "active",
            joinedAt: new Date(),
          },
        ],
        { session }
      );

      // Create refresh token session
      const familyId = crypto.randomUUID();

      const refreshToken = await createRefreshTokenRecord({
        userId: user._id,
        familyId,
        session,
      });

      // Generate access token
      const accessToken = generateAccessToken(user._id);

      responseData = {
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
          status: user.status,
        },
        organization: {
          _id: organization._id,
          name: organization.name,
          slug: organization.slug,
          plan: organization.plan,
        },
        accessToken,
        refreshToken,
      };
    });

    return responseData;
  } finally {
    await session.endSession();
  }
};

// ========================================
// LOGIN
// ========================================

export const loginUser = async ({ email, password }) => {
  // Password is select:false in User model,
  // so we explicitly select it.
  const user = await User.findOne({ email }).select("+password");

  // Generic error prevents revealing whether
  // an email exists in the database.
  if (!user) {
    throw new ApiError(401, "Invalid email or password");
  }

  // Check account status
  if (user.status !== "active") {
    throw new ApiError(403, "Your account is not active");
  }

  // Compare hashed password
  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) {
    throw new ApiError(401, "Invalid email or password");
  }

  // Create a new refresh token family/session
  const familyId = crypto.randomUUID();

  const refreshToken = await createRefreshTokenRecord({
    userId: user._id,
    familyId,
  });

  // Generate access token
  const accessToken = generateAccessToken(user._id);

  // Update last login
  user.lastLoginAt = new Date();

  await user.save();

  return {
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
      status: user.status,
    },
    accessToken,
    refreshToken,
  };
};

// ========================================
// REFRESH ACCESS TOKEN
// ========================================


export const refreshAccessToken = async (token) => {
  if (!token) {
    throw new ApiError(401, "Refresh token is required");
  }

  const tokenHash = hashToken(token);
  const session = await mongoose.startSession();

  let result;
  let failureMessage = null;

  try {
    await session.withTransaction(async () => {
      const storedToken = await RefreshToken.findOne({
        tokenHash,
      }).session(session);

      if (!storedToken) {
        failureMessage = "Invalid refresh token";
        return;
      }

      // Token reuse detection
      if (storedToken.revokedAt) {
        await RefreshToken.updateMany(
          {
            familyId: storedToken.familyId,
            revokedAt: null,
          },
          {
            $set: {
              revokedAt: new Date(),
            },
          },
          { session }
        );

        failureMessage =
          "Refresh token reuse detected. Please log in again.";

        return;
      }

      // Expiration check
      if (storedToken.expiresAt <= new Date()) {
        storedToken.revokedAt = new Date();

        await storedToken.save({ session });

        failureMessage = "Refresh token has expired";
        return;
      }

      // Validate user
      const user = await User.findById(storedToken.userId).session(session);

      if (!user || user.status !== "active") {
        failureMessage = "User account is unavailable";
        return;
      }

      // Generate replacement refresh token
      const newRefreshToken = await createRefreshTokenRecord({
        userId: user._id,
        familyId: storedToken.familyId,
        userAgent: storedToken.userAgent,
        ipAddress: storedToken.ipAddress,
        session,
      });

      const newTokenHash = hashToken(newRefreshToken);

      // Revoke old token
      storedToken.revokedAt = new Date();
      storedToken.replacedByTokenHash = newTokenHash;

      await storedToken.save({ session });

      result = {
        accessToken: generateAccessToken(user._id),
        refreshToken: newRefreshToken,
      };
    });

    // Throw AFTER the transaction commits
    if (failureMessage) {
      throw new ApiError(401, failureMessage);
    }

    return result;
  } finally {
    await session.endSession();
  }
};

export const getCurrentUser = async (userId) => {
  const user = await User.findById(userId).select(
    "-password"
  );

  if (!user) {
    const error = new Error("User not found");
    error.statusCode = 404;
    throw error;
  }

  return user;
};

// ========================================
// LOGOUT
// ========================================

export const logoutUser = async (token) => {
  // Logout should succeed even if cookie is missing.
  if (!token) {
    return;
  }

  const tokenHash = hashToken(token);

  await RefreshToken.findOneAndUpdate(
    {
      tokenHash,
      revokedAt: null,
    },
    {
      $set: {
        revokedAt: new Date(),
      },
    }
  );

  return;
};
