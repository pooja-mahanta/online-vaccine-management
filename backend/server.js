require("dotenv").config();
console.log("Loaded MONGODB_URI =", process.env.MONGODB_URI);

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

// ROUTES
const authRoutes = require("./routes/auth");
const vaccineRoutes = require("./routes/vaccines");
const ointmentRoutes = require("./routes/ointments");
const appointmentRoutes = require("./routes/appointmentRoutes");
const reminderRoutes = require("./routes/adminAppointments"); 
const dashboardRoutes = require("./routes/dashboard");
const adminStock = require("./routes/adminStock");
const ointmentRequestRoutes = require("./routes/ointmentRequests"); 

//MODELS
const Appointment = require("./models/Appointment");
const Vaccine = require("./models/Vaccine");
const Ointment = require("./models/Ointment");
const OintmentRequest = require("./models/OintmentRequest"); 

const { sendMail } = require("./utils/mailer");
const nodeCron = require("node-cron");

const app = express();

//Middleware
app.use(cors());
app.use(express.json());

connectDB();

//ROUTES MAPPING
app.use("/api/auth", authRoutes);
app.use("/api/vaccines", vaccineRoutes);
app.use("/api/ointments", ointmentRoutes);
app.use("/api/appointments/reminders", reminderRoutes);
app.use("/api/appointments", appointmentRoutes);
app.use("/api/admin/stock", adminStock);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/ointment-requests", ointmentRequestRoutes);

nodeCron.schedule("0 8 * * *", async () => {
  try {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);

    const start = new Date(tomorrow.setHours(0, 0, 0, 0));
    const end = new Date(tomorrow.setHours(23, 59, 59, 999));

    const appointments = await Appointment.find({
      date: { $gte: start, $lte: end },
      status: { $in: ["scheduled", "confirmed"] } 
    }).populate("user vaccine").lean();

    if (appointments.length === 0) {
      console.log("ℹ️ No appointments scheduled for tomorrow.");
      return;
    }

    await Promise.all(appointments.map(async (a) => {
      if (!a.user?.email) return;

      const html = `
        <div style="font-family: sans-serif; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
          <h2 style="color: #2563eb;">Appointment Reminder</h2>
          <p>Hello <b>${a.user.name}</b>,</p>
          <p>This is a friendly reminder for your upcoming vaccination:</p>
          <hr style="border: none; border-top: 1px solid #eee;" />
          <p><b>Vaccine:</b> ${a.vaccine?.name || "Vaccination"}</p>
          <p><b>Date:</b> ${new Date(a.date).toLocaleDateString()}</p>
          <p><b>Time:</b> ${a.time}</p>
          <br/>
          <p style="font-size: 0.9em; color: #666;">Please arrive 15 minutes early.</p>
        </div>
      `;

      return sendMail({
        to: a.user.email,
        subject: `Reminder: Vaccination Appointment for ${new Date(a.date).toLocaleDateString()}`,
        html
      });
    }));

    console.log(`✅ ${appointments.length} Appointment reminders processed`);
  } catch (err) {
    console.error("❌ Reminder Cron Error:", err);
  }
});

nodeCron.schedule("0 7 * * *", async () => {
  try {
    const threshold = 10;
    const lowVaccines = await Vaccine.find({ quantity: { $lte: threshold } });
    const lowOintments = await Ointment.find({ stock: { $lte: threshold } });

    if (!lowVaccines.length && !lowOintments.length) return;

    const html = `
      <h2>Low Stock Alert</h2>
      <h3>Vaccines</h3>
      <ul>${lowVaccines.map(v => `<li>${v.name} (${v.quantity})</li>`).join("")}</ul>
      <h3>Ointments</h3>
      <ul>${lowOintments.map(o => `<li>${o.name} (${o.stock})</li>`).join("")}</ul>
    `;

    await sendMail({
      to: "admin@example.com",
      subject: "Low Stock Alert",
      html
    });

    console.log("✅ Low stock email sent");
  } catch (err) {
    console.error("❌ Low Stock Cron Error:", err);
  }
});

const PORT = process.env.PORT || 8000;
app.listen(PORT, () => console.log(`✅ Server started on ${PORT}`));