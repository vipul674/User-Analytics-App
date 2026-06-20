const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema(
  {
    sessionId: { type: String, required: true, index: true },
    eventType: {
      type: String,
      enum: ["page_view", "click"],
      required: true,
      index: true
    },
    pageUrl: { type: String, required: true, index: true },
    timestamp: { type: Date, required: true, default: Date.now },
    x: { type: Number },
    y: { type: Number },
    viewportWidth: { type: Number },
    viewportHeight: { type: Number },
    userAgent: { type: String }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Event", eventSchema);
