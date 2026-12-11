import { requestReset, resetPassword } from "../controllers/recovery.js";
import { socketTicket } from "../socketTicket.js";
import { isLogin } from "../middleware/Auth.js";
import express from "express"

import {SendOpt, createUser , loginUser} from '../controllers/auth.js'

const route = express.Router();

route.post('/signup',createUser)

route.post('/sendotp', SendOpt)

route.post('/login',loginUser)

route.post("/logout", (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    sameSite: "none",
    secure: true
  });

  return res.json({ success: true, message: "Logged out successfully." });
});



route.post("/password-reset/request", requestReset);
route.post("/password-reset/confirm", resetPassword);
route.post("/socket-ticket", isLogin, socketTicket);
export default route