const nodemailer = require("nodemailer");

// ✅ Standardized for Gmail
const transporter = nodemailer.createTransport({
  service: 'gmail', 
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  },
  tls: {
    rejectUnauthorized: false 
  }
});

const sendMail = async ({ to, subject, text, html }) => {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.log("⚠️ SMTP not configured — skipping email");
    return { skipped: true };
  }

  try {
    const info = await transporter.sendMail({
      from: `"Vax & Ointment" <${process.env.SMTP_USER}>`,
      to,
      subject,
      text,
      html
    });

    console.log("📧 Email sent successfully to:", to);
    return info;
  } catch (error) {
    console.error("❌ Mailer Error:", error.message);
    throw error; 
  }
};

module.exports = { sendMail };