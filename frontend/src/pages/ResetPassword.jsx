// import React, { useState } from "react";
// import axios from "axios";
// import { useAuth } from "../context/AuthContext";
// import { resetPassword_API, verifyOTP_API } from "../services/auth_services";
// import { useNavigate } from "react-router-dom";

// const ResetPassword = () => {
//   const { deviceId } = useAuth();
//   const [otp, setOtp] = useState("");
//   const [password, setPassword] = useState("");
//   const [rePassword, setRePassword] = useState("");
//   const [isOtpVerified, setIsOtpVerified] = useState(false);
//   const navigate = useNavigate();
//   const handleVerifyOtp = async () => {
//     try {
//       //   const tempToken = localStorage.getItem("tempToken");

//       await verifyOTP_API({ deviceId, otp });

//       setIsOtpVerified(true);
//       alert("otp verified succesfully");
//     } catch (err) {
//       alert(err.response?.data?.message);
//     }
//   };
//   const handleResetPassword = async () => {
//     try {
//       const res = await resetPassword_API({ newPassword: password });
//       localStorage.removeItem("tempToken");
//       alert("password updated succesfully");
//       navigate("/login");
//     } catch (err) {
//       alert(err.response?.data?.message);
//     }
//   };

//   return (
//     <div className="space-y-4">
//       {/* OTP Input */}
//       <input
//         placeholder="Enter OTP"
//         value={otp}
//         type="password"
//         onChange={(e) => setOtp(e.target.value)}
//         className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
//       />

//       {/* Show verify button only if not verified */}
//       {!isOtpVerified && (
//         <button
//           onClick={handleVerifyOtp}
//           className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition duration-200"
//         >
//           Verify OTP
//         </button>
//       )}

//       {/* Show password fields AFTER OTP verified */}
//       {isOtpVerified && (
//         <>
//           <input
//             type="password"
//             placeholder="New Password"
//             value={password}
//             onChange={(e) => setPassword(e.target.value)}
//             className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
//           />

//           <input
//             type="password"
//             placeholder="Re-enter New Password"
//             value={rePassword}
//             onChange={(e) => setRePassword(e.target.value)}
//             className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
//           />

//           <button
//             onClick={handleResetPassword}
//             className="w-full bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 transition duration-200 font-medium"
//           >
//             Reset Password
//           </button>
//         </>
//       )}
//     </div>
//   );
// };

// export default ResetPassword;
