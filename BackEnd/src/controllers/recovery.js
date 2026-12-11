import { randomBytes, createHash } from "node:crypto";
import bcrypt from "bcrypt";
import Users from "../model/user.js";
import mailSender from "../utils/mailSender.js";

const digest = value => createHash("sha256").update(value).digest("hex");

export async function requestReset(req, res) {
  const email = typeof req.body?.email === "string" ? req.body.email.trim() : "";
  if (!email || email.length > 254) return res.status(400).json({ message: "Enter your account email." });
  const code = randomBytes(16).toString("hex");
  const hash = digest(code);
  const now = Date.now();
  const user = await Users.findOneAndUpdate({
    email, $or: [{ resetAfter: { $exists: false } }, { resetAfter: { $lte: new Date(now) } }]
  }, { resetHash: hash, resetAfter: new Date(now + 60000), resetExpires: new Date(now + 600000) });
  if (user) {
    try { await mailSender(user.email, "<p>Your FoodKart password reset code expires in 10 minutes.</p><p>" + code + "</p>", "Reset your FoodKart password"); }
    catch {
      await Users.updateOne({ _id: user._id, resetHash: hash }, { $unset: { resetHash: 1, resetExpires: 1 } });
      console.error("Password recovery email could not be delivered.");
    }
  }
  res.json({ message: "If this email has an account, check your inbox for a reset code." });
}

export async function resetPassword(req, res) {
  const { email, code, password } = req.body || {};
  if (typeof email !== "string" || typeof password !== "string" || password.length < 8 || Buffer.byteLength(password) > 72 ||
      typeof code !== "string" || !/^[a-f0-9]{32}$/.test(code))
    return res.status(400).json({ message: "Check the email, reset code and password (8 characters minimum, 72 bytes maximum)." });
  const filter = { email: email.trim(), resetHash: digest(code), resetExpires: { $gt: new Date() } };
  if (await Users.exists(filter)) {
    const hashed = await bcrypt.hash(password, 10);
    const result = await Users.updateOne({ ...filter, resetExpires: { $gt: new Date() } }, {
      password: hashed, $unset: { resetHash: 1, resetExpires: 1, resetAfter: 1 }
    });
    if (result.modifiedCount) return res.json({ message: "Password updated. Sign in with your new password." });
  }
  res.status(400).json({ message: "Invalid or expired reset code." });
}
