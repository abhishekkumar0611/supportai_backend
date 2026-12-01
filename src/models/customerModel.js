
import mongoose from "mongoose";

const customerSchema = new mongoose.Schema(
  {
    organizationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Organization",
      required: true,
      index: true,
    },

    name: {
      type: String,
      required: [true, "Customer name is required"],
      trim: true,
      maxlength: 100,
    },

    email: {
      type: String,
      lowercase: true,
      trim: true,
      default: null,
    },

    phone: {
      type: String,
      trim: true,
      default: "",
    },

    avatar: {
      type: String,
      default: "",
    },

    company: {
      type: String,
      trim: true,
      default: "",
    },

    jobTitle: {
      type: String,
      trim: true,
      default: "",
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
        "other",
      ],
      default: "manual",
    },

    totalTickets: {
      type: Number,
      default: 0,
      min: 0,
    },

    lastContactAt: {
      type: Date,
      default: null,
    },

    tags: {
      type: [String],
      default: [],
    },

    notes: {
      type: String,
      default: "",
      maxlength: 5000,
    },

    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },

    status: {
      type: String,
      enum: ["active", "blocked", "deleted"],
      default: "active",
    },
  },
  {
    timestamps: true,
  }
);

// Unique customer email per organization, but allow customers
// without an email address.
customerSchema.index(
  { organizationId: 1, email: 1 },
  {
    unique: true,
    partialFilterExpression: {
      email: { $type: "string" },
    },
  }
);

customerSchema.index({
  organizationId: 1,
  createdAt: -1,
});

customerSchema.index({
  organizationId: 1,
  status: 1,
});

customerSchema.index({
  organizationId: 1,
  name: 1,
});

const Customer = mongoose.model(
  "Customer",
  customerSchema
);

export default Customer;
