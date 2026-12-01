
import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
  {
    organizationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Organization",
      default: null,
    },

    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    type: {
      type: String,
      enum: [
        "ticket_created",
        "ticket_assigned",
        "ticket_updated",
        "ticket_resolved",
        "new_message",
        "team_invitation",
        "system",
        "ai_handoff",
      ],
      required: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },

    message: {
      type: String,
      required: true,
      maxlength: 2000,
    },

    entityType: {
      type: String,
      enum: [
        "ticket",
        "conversation",
        "customer",
        "organization",
        "system",
        "other",
      ],
      default: "other",
    },

    entityId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
    },

    link: {
      type: String,
      default: "",
    },

    readAt: {
      type: Date,
      default: null,
    },

    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: true,
  }
);

// Unread notifications
notificationSchema.index({
  userId: 1,
  readAt: 1,
  createdAt: -1,
});

// Organization notification filtering
notificationSchema.index({
  organizationId: 1,
  createdAt: -1,
});

const Notification = mongoose.model(
  "Notification",
  notificationSchema
);

export default Notification;
