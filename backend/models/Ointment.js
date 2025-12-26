const mongoose = require("mongoose");

const ointmentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    stock: {
      type: Number,
      default: 0,   // ✅ THIS FIXES YOUR ISSUE
    },

    description: {
      type: String,
      default: "Apply externally as directed by physician.",
    },

    precautions: {
      type: String,
      default: "Avoid contact with eyes. Keep out of reach of children.",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Ointment", ointmentSchema);
