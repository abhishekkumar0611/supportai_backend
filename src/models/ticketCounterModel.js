
import mongoose from "mongoose";

const ticketCounterSchema = new mongoose.Schema(
  {
    organizationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Organization",
      required: true,
      unique: true,
    },

    sequence: {
      type: Number,
      default: 1000,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

const TicketCounter = mongoose.model(
  "TicketCounter",
  ticketCounterSchema
);

export default TicketCounter;
