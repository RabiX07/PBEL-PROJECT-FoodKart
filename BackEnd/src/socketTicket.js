import jwt from "jsonwebtoken";
export function socketTicket(req, res) {
  const room = req.admin ? "staff" : "user:" + req.user.userId;
  const ticket = jwt.sign({ room }, process.env.JWT_SECRET, { audience: "foodkart-socket", expiresIn: "60s" });
  res.set("Cache-Control", "no-store").json({ ticket });
}
