import jwt from "jsonwebtoken";
import Admin from "../model/Admin.js";

export async function isAdminLogin(req, res, next) {
  let claims;
  try {
    claims = jwt.verify(req.cookies.adminToken || req.headers.authorization?.split(" ")[1], process.env.JWT_SECRET);
  } catch {
    return res.status(401).json({ message: "Sign in to the admin panel." });
  }
  const admin = claims.adminId && await Admin.findById(claims.adminId).select("role");
  if (!admin) return res.status(401).json({ message: "Admin account required." });
  req.admin = { adminId: admin._id, role: admin.role };
  next();
}

export const allowRoles = (...roles) => (req, res, next) => {
  if (!roles.includes(req.admin.role)) return res.status(403).json({ message: "Access denied for this role." });
  next();
};
export const management = allowRoles("manager", "superadmin");
export const isSuperAdmin = [isAdminLogin, allowRoles("superadmin")];
