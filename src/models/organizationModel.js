import mongoose from "mongoose";

const organizationSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    email: {
      type: String,
      lowercase: true,
      trim: true,
    },

    logo: {
      type: String,
      default: "",
    },

    plan: {
      type: String,
      enum: ["free", "starter", "pro", "enterprise"],
      default: "free",
    },

    status: {
      type: String,
      enum: ["active", "suspended", "cancelled"],
      default: "active",
    },

    settings: {
      timezone: {
        type: String,
        default: "Asia/Kolkata",
      },

      defaultLanguage: {
        type: String,
        default: "en",
      },
    },

    website: {
      type: String,
      trim: true,
      default: "",
    },

    industry: {
      type: String,
      trim: true,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

const Organization = mongoose.model(
  "Organization",
  organizationSchema
);

export default Organization;