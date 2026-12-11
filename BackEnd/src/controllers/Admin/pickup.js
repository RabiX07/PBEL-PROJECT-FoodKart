import mongoose from "mongoose";
import { createHmac, timingSafeEqual } from "node:crypto";
import Orders from "../../model/Orders.js";
import Notification from "../../model/Notification.js";
import { getIO } from "../../socket.js";

export function pickupCode(id) {
  const signature = createHmac("sha256", process.env.JWT_SECRET).update("foodkart-pickup:" + id).digest("base64url");
  return id + "." + signature;
}

export async function collect(req, res) {
  const token = req.body?.token;
  if (typeof token !== "string" || !/^[a-f0-9]{24}\.[A-Za-z0-9_-]{43}$/.test(token))
    return res.status(400).json({ message: "Invalid FoodKart pickup QR." });
  const id = token.slice(0, 24);
  if (!timingSafeEqual(Buffer.from(token), Buffer.from(pickupCode(id))))
    return res.status(400).json({ message: "Invalid FoodKart pickup QR." });

  const order = await mongoose.connection.transaction(async session => {
    const updated = await Orders.findOneAndUpdate({ _id: id, status: "Paid", orderState: "Ready to collect" },
      { orderState: "completed" }, { new: true, session });
    if (updated) await Notification.deleteMany({ orderId: id, type: "order", title: "Order Ready" }, { session });
    return updated;
  });
  if (!order) return res.status(409).json({ message: "Already collected or unavailable." });
  getIO().to("user:" + order.userId).emit("order-collected", { orderId: id });
  res.json({ success: true, orderId: id });
}
