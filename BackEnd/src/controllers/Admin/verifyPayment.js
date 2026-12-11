import Users from "../../model/user.js";
import Orders from "../../model/Orders.js";
import { getIO } from "../../socket.js";

export async function pendingPayments(req, res) {
  const email = typeof req.query.email === "string" ? req.query.email.trim() : "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254)
    return res.status(400).json({ message: "Enter a complete email address." });
  const customers = await Users.find({ email }).collation({ locale: "en", strength: 2 }).select("_id");
  if (customers.length > 1) return res.status(409).json({ message: "Multiple accounts match this email. Check the customer record." });
  const orders = customers.length ? await Orders.find({
    userId: customers[0]._id, paymentMethod: "ODC", status: "Pending Payment"
  }).populate("items.productId").sort({ orderDate: 1 }) : [];
  res.json({ success: true, orders });
}

export async function confirmPayment(req, res) {
  const order = await Orders.findOneAndUpdate({
    _id: req.params.orderId, paymentMethod: "ODC", status: "Pending Payment"
  }, { status: "Paid", orderState: "Processing" }, { new: true }).populate("items.productId");
  if (!order) return res.status(409).json({ message: "This order is no longer awaiting cash payment." });
  getIO().to("staff").emit("new-order", order);
  res.json({ success: true, order });
}
