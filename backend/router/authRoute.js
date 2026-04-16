import express from "express";
import {
  login,
  logout,
  refreshToken,
  reset_password,
  send_otp,
  verify_otp,
} from "../controller/auth_controller.js";
import { verifyTempToken } from "../middlewares/verifyToken.js";
const router = express.Router();

router.post("/login", login);
router.post("/refresh-token", refreshToken);
router.post("/logout", logout);
router.post("/sendOTP", send_otp);
router.post("/verifyOTP", verifyTempToken, verify_otp);
router.post("/reset_password", verifyTempToken, reset_password);

export default router;
