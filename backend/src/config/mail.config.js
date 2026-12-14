import "dotenv/config";
import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 465,
  secure: true,

  auth: {
    type: "OAuth2",
    user: process.env.GOOGLE_USER,
    clientId: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    refreshToken: process.env.GOOGLE_REFRESH_TOKEN,
  },

  logger: true,
  debug: true,

  connectionTimeout: 20000,
  greetingTimeout: 15000,
  socketTimeout: 30000,
});

transporter
  .verify()
  .then(() => {
    console.log("Gmail SMTP authentication successful");
  })
  .catch((error) => {
    console.error("Gmail SMTP verification failed:", {
      message: error.message,
      code: error.code,
      command: error.command,
    });
  });

export default transporter;
