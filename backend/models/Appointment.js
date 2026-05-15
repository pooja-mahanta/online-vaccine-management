const mongoose = require("mongoose");

const appointmentSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  vaccine: { type: mongoose.Schema.Types.ObjectId, ref: "Vaccine", required: true },

  date: { type: Date, required: true },
  time: { type: String, required: true }, 

  createdAt: { type: Date, default: Date.now },

  cancelled: { type: Boolean, default: false },
  cancelledAt: { type: Date },
  
  rescheduledAt: { type: Date },
  status: { 
    type: String, 
    enum: ['scheduled', 'confirmed', 'cancelled', 'completed'], 
    default: 'scheduled' 
  },
},
{ collection: 'appointments', strict: false });

module.exports = mongoose.model("Appointment", appointmentSchema, "appointments");