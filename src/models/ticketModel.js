
import mongoose from "mongoose";

const ticketSchema = new mongoose.Schema(
  {
    organizationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Organization",
      required: true,
    },

    ticketNumber: {
      type: Number,
      required: true,
    },

    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
      required: true,
    },

    subject: {
      type: String,
      required: [true, "Ticket subject is required"],
      trim: true,
      maxlength: 200,
    },

    description: {
      type: String,
      required: [true, "Ticket description is required"],
      maxlength: 20000,
    },

    category: {
      type: String,
      trim: true,
      default: "general",
    },

    priority: {
      type: String,
      enum: ["low", "medium", "high", "urgent"],
      default: "medium",
    },

    status: {
      type: String,
      enum: [
        "open",
        "in_progress",
        "waiting",
        "resolved",
        "closed",
      ],
      default: "open",
    },

    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    assignedAt: {
      type: Date,
      default: null,
    },

    source: {
      type: String,
      enum: [
        "web",
        "email",
        "chat",
        "phone",
        "social",
        "manual",
        "api",
      ],
      default: "web",
    },

    tags: {
      type: [String],
      default: [],
    },

    aiSummary: {
      type: String,
      default: "",
    },

    aiCategory: {
      type: String,
      default: "",
    },

    aiSentiment: {
      type: String,
      enum: [
        "positive",
        "neutral",
        "negative",
        "mixed",
        "unknown",
      ],
      default: "unknown",
    },

    aiSuggestedPriority: {
      type: String,
      enum: ["low", "medium", "high", "urgent"],
      default: null,
    },

    aiProcessedAt: {
      type: Date,
      default: null,
    },

    firstResponseAt: {
      type: Date,
      default: null,
    },

    resolvedAt: {
      type: Date,
      default: null,
    },

    closedAt: {
      type: Date,
      default: null,
    },

    dueAt: {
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

// Ticket numbers must be unique within each organization.
ticketSchema.index(
  { organizationId: 1, ticketNumber: 1 },
  { unique: true }
);

// Common ticket queries.
ticketSchema.index({
  organizationId: 1,
  status: 1,
  createdAt: -1,
});

ticketSchema.index({
  organizationId: 1,
  priority: 1,
  status: 1,
});

ticketSchema.index({
  organizationId: 1,
  assignedTo: 1,
  status: 1,
});

ticketSchema.index({
  organizationId: 1,
  customerId: 1,
  createdAt: -1,
});

ticketSchema.index({
  organizationId: 1,
  updatedAt: -1,
});

const Ticket = mongoose.model("Ticket", ticketSchema);

export default Ticket;
