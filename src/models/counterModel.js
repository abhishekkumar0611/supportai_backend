import mongoose from "mongoose";

const counterSchema = new mongoose.Schema({
  organizationId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
  },

  name: {
    type: String,
    required: true,
  },

  sequence: {
    type: Number,
    default: 0,
  },
});

counterSchema.index(
  { organizationId: 1, name: 1 },
  { unique: true }
);

export default mongoose.model("Counter", counterSchema);