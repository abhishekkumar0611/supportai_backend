import mongoose from "mongoose";

const ticketSchema = new mongoose.Schema(
  {
    organizationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Organization",
      required: true,
      index: true,
    },

    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
      required: true,
    },

    ticketNumber: {
      type: Number,
      required: true,
    },

    subject: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },

    description: {
      type: String,
      required: true,
    },

    status: {
      type: String,
      enum: [
        "open",
        "in_progress",
        "pending",
        "resolved",
        "closed",
      ],
      default: "open",
    },

    priority: {
      type: String,
      enum: ["low", "medium", "high", "urgent"],
      default: "medium",
    },

    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    source: {
      type: String,
      enum: ["email", "web", "chat", "api"],
      default: "web",
    },

    tags: {
      type: [String],
      default: [],
    },

    resolvedAt: {
      type: Date,
      default: null,
    },

    closedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

ticketSchema.index(
  { organizationId: 1, ticketNumber: 1 },
  { unique: true }
);

ticketSchema.index({
  organizationId: 1,
  status: 1,
  createdAt: -1,
});

ticketSchema.index({
  organizationId: 1,
  assignedTo: 1,
});

export default mongoose.model("Ticket", ticketSchema);