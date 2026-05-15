const express = require("express");
const router = express.Router();
const Appointment = require("../models/Appointment");
const { sendMail } = require("../utils/mailer"); // ✅ Use your working utility

// @route   POST /api/appointments/reminders/send
router.post("/send", async (req, res) => {
  try {
    const { appointmentId } = req.body;
    console.log("🔔 Reminder request for ID:", appointmentId);

    // 1. Fetch appointment and populate user/vaccine details
    // Ensure "user" and "vaccine" match the field names in your Appointment model
    const appt = await Appointment.findById(appointmentId).populate("user vaccine");

    if (!appt) {
      return res.status(404).json({ message: "Appointment not found in database" });
    }

    if (!appt.user?.email) {
      return res.status(400).json({ message: "User or registered email not found" });
    }

    // 2. Compose the HTML content
    const htmlContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; border: 1px solid #e2e8f0; border-radius: 12px; padding: 25px; color: #1e293b;">
        <h2 style="color: #2563eb; margin-top: 0;">Appointment Reminder</h2>
        <p>Hello <b>${appt.user.name}</b>,</p>
        <p>This is a reminder for your upcoming vaccination appointment:</p>
        <div style="background-color: #f8fafc; padding: 15px; border-radius: 8px; margin: 20px 0;">
          <p style="margin: 5px 0;">📌 <b>Vaccine:</b> ${appt.vaccine?.name || "Vaccination"}</p>
          <p style="margin: 5px 0;">📅 <b>Date:</b> ${new Date(appt.date).toLocaleDateString()}</p>
          <p style="margin: 5px 0;">⏰ <b>Time:</b> ${appt.time}</p>
        </div>
        <p style="font-size: 0.9em; color: #64748b;">Please arrive 15 minutes before your time. If you need to reschedule, please log in to your dashboard.</p>
      </div>
    `;

    // 3. Send using your working mailer utility
    await sendMail({
      to: appt.user.email,
      subject: `Reminder: Your ${appt.vaccine?.name || "Vaccination"} Appointment`,
      html: htmlContent
    });

    console.log("✅ Reminder sent successfully to:", appt.user.email);
    res.json({ message: "Reminder email sent successfully to " + appt.user.email });
  } catch (err) {
    console.error("❌ Reminder Route Error:", err.message);
    res.status(500).json({ message: "Failed to send reminder: " + err.message });
  }
});

module.exports = router;