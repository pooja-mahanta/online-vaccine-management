const express = require("express");
const router = express.Router();
const auth = require("../middleware/authMiddleware");
const Appointment = require("../models/Appointment");
const { sendMail } = require("../utils/mailer");

//ADMIN: GET ALL Appointments
router.get("/", auth, async (req, res) => {
  try {
    if (req.user.role !== "admin")
      return res.status(403).json({ message: "Admin access only" });

    const appts = await Appointment.find()
      .populate("user", "name email") 
      .populate("vaccine", "name")
      .sort({ date: 1 });

    res.json(appts);
  } catch (err) {
    res.status(500).json({ message: "Failed to load appointments" });
  }
});

//UPCOMING REMINDERS (Updated for All Visibility)
router.get("/upcoming", auth, async (req, res) => {
  try {
    console.log("🚀 SUCCESS: The request reached the right file!");
    
    // Using an empty query {} to ensure it finds everything for now
    const appts = await Appointment.find({})
      .populate("user", "name email")
      .populate("vaccine", "name")
      .sort({ date: 1 });

    console.log(`📊 Found ${appts.length} records. Sending to frontend...`);
    res.json(appts);
  } catch (err) {
    console.error("❌ ERROR:", err);
    res.status(500).json({ message: "Server Error" });
  }
});

// SEND EMAIL REMINDER 
router.post("/reminders/send", auth, async (req, res) => {
  const { appointmentId } = req.body;
  try {
    if (req.user.role !== "admin")
      return res.status(403).json({ message: "Admin access only" });

    const appt = await Appointment.findById(appointmentId).populate("user vaccine");

    if (!appt || !appt.user?.email)
      return res.status(404).json({ message: "Appointment or User Email not found" });

    await sendMail({
      to: appt.user.email,
      subject: `Reminder: ${appt.vaccine.name} Appointment`,
      html: `<h3>Hello ${appt.user.name},</h3><p>Reminder for ${appt.vaccine.name} on ${new Date(appt.date).toLocaleDateString()}.</p>`,
    });

    res.json({ message: "Reminder sent successfully!" });
  } catch (err) {
    res.status(500).json({ message: "Error sending reminder" });
  }
});

module.exports = router;