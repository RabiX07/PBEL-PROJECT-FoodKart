import { socketTicket } from "../../socketTicket.js";
import { allowRoles } from "../../middleware/AdminAuth.js";
import express from "express";
import { adminLogin, createAdmin, getAdminProfile } from "../../controllers/Admin/adminAuthController.js";
import { isAdminLogin, isSuperAdmin } from "../../middleware/AdminAuth.js";
import { isLogin } from "../../middleware/Auth.js";


const router = express.Router();


router.post("/create",isSuperAdmin, createAdmin);
router.post("/login", adminLogin);
router.get('/getprofile', isAdminLogin,  getAdminProfile);

router.post("/socket-ticket", [isAdminLogin, allowRoles("staff")], socketTicket);
export default router;