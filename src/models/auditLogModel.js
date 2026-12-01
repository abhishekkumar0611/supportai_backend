
import mongoose from "mongoose";

const auditLogSchema = new mongoose.Schema(
  {
    organizationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Organization",
      default: null,
    },

    actorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    actorType: {
      type: String,
      enum: ["user", "customer", "ai", "system"],
      default: "user",
    },

    action: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },

    entityType: {
      type: String,
      enum: [
        "user",
        "organization",
        "member",
        "customer",
        "ticket",
        "conversation",
        "message",
        "knowledge_document",
        "billing",
        "ai",
        "system",
        "other",
      ],
      default: "other",
    },

    entityId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
    },

    description: {
      type: String,
      default: "",
      maxlength: 2000,
    },

    ipAddress: {
      type: String,
      default: "",
    },

    userAgent: {
      type: String,
      default: "",
    },

    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },

    outcome: {
      type: String,
      enum: ["success", "failure"],
      default: "success",
    },
  },
  {
    timestamps: true,
  }
);

// Audit history for an organization
auditLogSchema.index({
  organizationId: 1,
  createdAt: -1,
});

// User activity history
auditLogSchema.index({
  actorId: 1,
  createdAt: -1,
});

// Entity history
auditLogSchema.index({
  entityType: 1,
  entityId: 1,
  createdAt: -1,
});

const AuditLog = mongoose.model(
  "AuditLog",
  auditLogSchema
);

export default AuditLog;
