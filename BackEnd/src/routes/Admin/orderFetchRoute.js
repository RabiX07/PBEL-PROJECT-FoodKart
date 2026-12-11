import express from "express";

import {
    fetchAllOrders,
    markOrderReady
} from "../../controllers/Admin/fetchOrders.js";

import { isAdminLogin } from "../../middleware/AdminAuth.js";

import { management, allowRoles } from "../../middleware/AdminAuth.js";
import { pendingPayments, confirmPayment } from "../../controllers/Admin/verifyPayment.js";
import { collect } from "../../controllers/Admin/pickup.js";
const router = express.Router();
router.use(isAdminLogin);
router.param("orderId", (req, res, next, id) => /^[0-9a-f]{24}$/i.test(id) ? next() : res.status(400).json({ message: "Invalid order ID." }));
router.get("/pending-payments", management, pendingPayments);
router.patch("/:orderId/payment", management, confirmPayment);
router.post("/collect", allowRoles("staff"), collect);


// Get all active Paid + Processing orders
// Returned in FCFS order
router.get(
    "/fetch-all",
    allowRoles("staff", "manager", "superadmin"),
    fetchAllOrders
);


// Mark the current order as Ready to collect
router.patch(
    "/:orderId/ready",
    allowRoles("staff", "manager", "superadmin"),
    markOrderReady
);


export default router;