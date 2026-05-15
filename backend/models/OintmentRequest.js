const mongoose = require("mongoose");

const OintmentRequestSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  ointment: { type: mongoose.Schema.Types.ObjectId, ref: "Ointment", required: true },
  status: { type: String, enum: ["pending", "completed", "cancelled"], default: "pending" },
  requestDate: { type: Date, default: Date.now }
});

module.exports = mongoose.model("OintmentRequest", OintmentRequestSchema);