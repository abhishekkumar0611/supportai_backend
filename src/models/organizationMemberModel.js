import mongoose from "mongoose";

const organizationMemberSchema = new mongoose.Schema(
  {
    organizationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Organization",
      required: true,
    },

    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    role: {
      type: String,
      enum: ["owner", "admin", "manager", "agent"],
      default: "agent",
    },

    status: {
      type: String,
      enum: ["active", "invited", "suspended"],
      default: "active",
    },

    permissions: {
      type: [String],
      default: [],
    },

    joinedAt: {
  type: Date,
  default: Date.now,
},
  },
  
  {
    timestamps: true,
  }
);

// A user can only have one membership per organization.
organizationMemberSchema.index(
  { organizationId: 1, userId: 1 },
  { unique: true }
);

const OrganizationMember = mongoose.model(
  "OrganizationMember",
  organizationMemberSchema
);

export default OrganizationMember;