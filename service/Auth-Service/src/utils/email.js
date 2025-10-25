import nodemailer from "nodemailer";

/**
 * Sends OTP either using configured SMTP or falls back to Ethereal (test) account.
 * Returns info object. For Ethereal, nodemailer.getTestMessageUrl(info) will be logged.
 */
export async function sendOtpEmail(to, otp) {
  let transporter;
  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: process.env.SMTP_SECURE === "true", // true for 465
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  } else {
    // create a test account (Ethereal) for local development
    const testAccount = await nodemailer.createTestAccount();
    transporter = nodemailer.createTransport({
      host: testAccount.smtp.host,
      port: testAccount.smtp.port,
      secure: testAccount.smtp.secure,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
    });
  }

  const from = process.env.FROM_EMAIL || "Auth Service <no-reply@example.com>";

  const message = {
    from,
    to,
    subject: "Your verification OTP",
    text: `Your OTP code is ${otp}. It expires in ${process.env.OTP_TTL_MINUTES || 10} minutes.`,
    html: `<p>Your OTP code is <b>${otp}</b>. It expires in ${process.env.OTP_TTL_MINUTES || 10} minutes.</p>`,
  };

  const info = await transporter.sendMail(message);

  // if using ethereal, print preview URL for the developer
  if (!process.env.SMTP_HOST) {
    console.log("Ethereal message preview URL:", nodemailer.getTestMessageUrl(info));
  }
  
  return info;
}
