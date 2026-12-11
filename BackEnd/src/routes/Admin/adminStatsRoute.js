import express from "express";

import { getAdminStats } from "../../controllers/Admin/adminStatsController.js";

import { isAdminLogin, management } from "../../middleware/AdminAuth.js";

const router = express.Router();


// Get admin dashboard statistics
router.get(
    "/",
    isAdminLogin,
    management, getAdminStats
);


export default router;