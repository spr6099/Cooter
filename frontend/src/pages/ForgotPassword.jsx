import React, { useState } from "react";
import axios from "axios";
import {
  resetPassword_API,
  sendOTP_API,
  verifyOTP_API,
} from "../services/auth_services";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

const ForgotPassword = () => {
  const [value, setValue] = useState("");
  const [type, setType] = useState("email"); // email or mobile
  const { deviceId } = useAuth();
  const [loading, setloading] = useState(false);
  const [stage, setStage] = useState("sendOTP");
  const navigate = useNavigate();

  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [rePassword, setRePassword] = useState("");
  const [isOtpVerified, setIsOtpVerified] = useState(false);

  const handleSendOTP = async () => {
    try {
      setloading(true);
      const res = await sendOTP_API({
        type,
        value,
        purpose: "forgot-password",
        deviceId,
      });

      localStorage.setItem("tempToken", res.data.tempToken);
      alert("OTP sent");
      setStage("verifyOTP");
      //   navigate("/reset-password");
    } catch (err) {
      alert(err.response?.data?.error || err.response?.data?.message);
    } finally {
      setloading(false);
    }
  };

  const handleVerifyOtp = async () => {
    try {
      //   const tempToken = localStorage.getItem("tempToken");

      await verifyOTP_API({ deviceId, otp });

      //   setIsOtpVerified(true);
      alert("otp verified succesfully");
    } catch (err) {
      alert(err.response?.data?.message);
    }
  };

  const handleResetPassword = async () => {
    // ✅ Validation
    if (!password || !confirmPassword) {
      return Alert.alert("Validation", "Please enter all fields");
    }

    if (password.length < 6) {
      return Alert.alert(
        "Validation",
        "Password must be at least 6 characters",
      );
    }

    if (password !== confirmPassword) {
      return Alert.alert("Validation", "Passwords do not match");
    }

    try {
      setloading(true);

      // ✅ API call
      await resetPassword_API({ newPassword: password });

      // ✅ cleanup
      await AsyncStorage.removeItem("tempToken");

      // ✅ success
      Alert.alert("Success", "Password changed successfully", [
        {
          text: "OK",
          onPress: () => navigation.replace("Login"),
        },
      ]);
    } catch (error) {
      Alert.alert(
        "Error",
        error?.response?.data?.message || "Password reset failed",
      );
    } finally {
      setloading(false);
    }
  };
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white shadow-lg rounded-2xl p-8 w-full max-w-md">
        <h2 className="text-2xl font-semibold text-center mb-6 text-gray-800">
          Forgot Password
        </h2>
        <div className="space-y-4">
          <select
            onChange={(e) => setType(e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="email">Email</option>
            <option value="mobile">Mobile</option>
          </select>

          <input
            type="text"
            placeholder="Enter email or mobile"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          <button
            onClick={handleSendOTP}
            disabled={loading}
            className={`w-full py-3 rounded-lg text-white transition duration-200 flex items-center justify-center gap-2
                ${
                  loading
                    ? "bg-blue-400 cursor-not-allowed"
                    : "bg-blue-600 hover:bg-blue-700"
                }
                `}
          >
            {loading ? (
              <>
                <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                Sending...
              </>
            ) : (
              "Send OTP"
            )}
          </button>
        </div>
        {stage !== "sendOTP" && (
          <div className="space-y-4">
            {/* OTP Input */}
            <input
              placeholder="Enter OTP"
              value={otp}
              type="password"
              onChange={(e) => setOtp(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />

            {/* Show verify button only if not verified */}
            {!isOtpVerified && (
              <button
                onClick={handleVerifyOtp}
                className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition duration-200"
              >
                Verify OTP
              </button>
            )}

            {/* Show password fields AFTER OTP verified */}
            {isOtpVerified && (
              <>
                <input
                  type="password"
                  placeholder="New Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                />

                <input
                  type="password"
                  placeholder="Re-enter New Password"
                  value={rePassword}
                  onChange={(e) => setRePassword(e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                />

                <button
                  onClick={handleResetPassword}
                  className="w-full bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 transition duration-200 font-medium"
                >
                  Reset Password
                </button>
              </>
            )}
          </div>
        )}
        <button
          onClick={() => navigate("/login")}
          className="w-full mt-4 bg-gray-800 text-white py-3 rounded-lg hover:bg-gray-900 transition duration-200 font-medium"
        >
          Back to Login
        </button>
      </div>
    </div>
  );
};

export default ForgotPassword;
