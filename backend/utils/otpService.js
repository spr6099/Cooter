import { transporter } from "./mailer.js";
import axios from "axios";
export const sendEmailOTP = async (email, otp) => {
  try {
    const mailOptions = {
      from: `"Cooter Events" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: "Your OTP Code",
      html: `
        <div style="font-family: Arial; padding: 20px;">
          <h2>OTP Verification</h2>
          <p>Your OTP is:</p>
          <h1 style="color: #007bff;">${otp}</h1>
          <p>This OTP is valid for 5 minutes.</p>
        </div>
      `,
    };

    const info = await transporter.sendMail(mailOptions);

    console.log("Email sent:", info.messageId);

    return true;
  } catch (error) {
    console.error("Email send error:", error);
    return false;
  }
};

export const sendSMSOTP = async (mobile, otp) => {
  try {
    const response = await axios.post(
      "https://www.fast2sms.com/dev/bulkV2",
      {
        route: "q", // transactional route (OTP)
        message: `Your OTP is ${otp}. Do not share it. Valid for 5 minutes.`,
        language: "english",
        numbers: mobile, // e.g. "9876543210"
      },
      {
        headers: {
          authorization: process.env.FAST2SMS_API_KEY,
          "Content-Type": "application/json",
        },
      },
    );

    // ✅ Success check
    if (response.data.return === true) {
      console.log("✅ OTP SMS sent successfully");
      return true;
    } else {
      console.log("❌ SMS failed:", response.data);
      return false;
    }
  } catch (error) {
    console.error("❌ SMS Error:", error.response?.data || error.message);
    return false;
  }
};
