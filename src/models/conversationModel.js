
import mongoose from "mongoose";

const conversationSchema = new mongoose.Schema(
  {
    organizationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Organization",
      required: true,
    },

    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
      required: true,
    },

    ticketId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Ticket",
      default: null,
    },

    assignedAgent: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    channel: {
      type: String,
      enum: [
        "web_chat",
        "email",
        "phone",
        "whatsapp",
        "social",
        "other",
      ],
      default: "web_chat",
    },

    status: {
      type: String,
      enum: [
        "active",
        "waiting",
        "resolved",
        "closed",
      ],
      default: "active",
    },

    aiEnabled: {
      type: Boolean,
      default: true,
    },

    aiHandoff: {
      type: Boolean,
      default: false,
    },

    handoffReason: {
      type: String,
      default: "",
    },

    subject: {
      type: String,
      trim: true,
      default: "",
      maxlength: 200,
    },

    lastMessageAt: {
      type: Date,
      default: null,
    },

    lastMessagePreview: {
      type: String,
      default: "",
      maxlength: 200,
    },

    resolvedAt: {
      type: Date,
      default: null,
    },

    closedAt: {
      type: Date,
      default: null,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Inbox sorting
conversationSchema.index({
  organizationId: 1,
  status: 1,
  lastMessageAt: -1,
});

// Agent inbox
conversationSchema.index({
  organizationId: 1,
  assignedAgent: 1,
  status: 1,
});

// Customer history
conversationSchema.index({
  organizationId: 1,
  customerId: 1,
  lastMessageAt: -1,
});

// Ticket-related conversations
conversationSchema.index({
  organizationId: 1,
  ticketId: 1,
});

const Conversation = mongoose.model(
  "Conversation",
  conversationSchema
);

export default Conversation;
