const express = require("express");
const router = express.Router();
const User = require("../models/User");
const Appointment = require("../models/Appointment");
const Ointment = require("../models/Ointment");

router.get("/dashboard", async (req, res) => {
  try {
    const userCount = await User.countDocuments();
    const appointmentCount = await Appointment.countDocuments({ canceled: { $ne: true } });
    const lowStockOintments = await Ointment.countDocuments({ stock: { $lte: 5 } });

    res.json({
      users: userCount,
      appointments: appointmentCount,
      lowStock: lowStockOintments,
    });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch dashboard stats" });
  }
});

module.exports = router;