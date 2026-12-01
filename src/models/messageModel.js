
import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
  {
    organizationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Organization",
      required: true,
    },

    conversationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Conversation",
      required: true,
    },

    senderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    senderType: {
      type: String,
      enum: ["customer", "agent", "ai", "system"],
      required: true,
    },

    content: {
      type: String,
      required: true,
      maxlength: 50000,
    },

    contentType: {
      type: String,
      enum: ["text", "image", "file", "system"],
      default: "text",
    },

    attachments: [
      {
        fileName: {
          type: String,
          default: "",
        },

        fileUrl: {
          type: String,
          required: true,
        },

        mimeType: {
          type: String,
          default: "",
        },

        size: {
          type: Number,
          default: 0,
        },
      },
    ],

    status: {
      type: String,
      enum: ["sent", "delivered", "read", "failed"],
      default: "sent",
    },

    readAt: {
      type: Date,
      default: null,
    },

    deliveredAt: {
      type: Date,
      default: null,
    },

    aiMetadata: {
      model: {
        type: String,
        default: "",
      },

      promptTokens: {
        type: Number,
        default: 0,
      },

      completionTokens: {
        type: Number,
        default: 0,
      },

      totalTokens: {
        type: Number,
        default: 0,
      },

      sources: [
        {
          documentId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "KnowledgeDocument",
          },

          title: {
            type: String,
            default: "",
          },

          chunkId: {
            type: String,
            default: "",
          },
        },
      ],

      confidence: {
        type: Number,
        min: 0,
        max: 1,
        default: null,
      },

      handoffRecommended: {
        type: Boolean,
        default: false,
      },
    },
  },
  {
    timestamps: true,
  }
);

// Conversation timeline
messageSchema.index({
  organizationId: 1,
  conversationId: 1,
  createdAt: 1,
});

// Message sender lookup
messageSchema.index({
  organizationId: 1,
  senderId: 1,
  createdAt: -1,
});

const Message = mongoose.model("Message", messageSchema);

export default Message;
