
import mongoose from "mongoose";

const knowledgeDocumentSchema = new mongoose.Schema(
  {
    organizationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Organization",
      required: true,
    },

    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 255,
    },

    description: {
      type: String,
      default: "",
      maxlength: 2000,
    },

    originalFileName: {
      type: String,
      required: true,
    },

    fileUrl: {
      type: String,
      required: true,
    },

    storageKey: {
      type: String,
      default: "",
    },

    fileType: {
      type: String,
      enum: ["pdf", "docx", "txt", "csv", "md"],
      required: true,
    },

    mimeType: {
      type: String,
      default: "",
    },

    fileSize: {
      type: Number,
      required: true,
      min: 0,
    },

    status: {
      type: String,
      enum: [
        "uploaded",
        "processing",
        "ready",
        "failed",
        "deleting",
      ],
      default: "uploaded",
    },

    chunkCount: {
      type: Number,
      default: 0,
      min: 0,
    },

    version: {
      type: Number,
      default: 1,
      min: 1,
    },

    processingError: {
      type: String,
      default: "",
    },

    processedAt: {
      type: Date,
      default: null,
    },

    lastIndexedAt: {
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

knowledgeDocumentSchema.index({
  organizationId: 1,
  status: 1,
  createdAt: -1,
});

knowledgeDocumentSchema.index({
  organizationId: 1,
  uploadedBy: 1,
});

knowledgeDocumentSchema.index({
  organizationId: 1,
  title: 1,
});

const KnowledgeDocument = mongoose.model(
  "KnowledgeDocument",
  knowledgeDocumentSchema
);

export default KnowledgeDocument;
