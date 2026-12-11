import { isAdminLogin, management } from "../middleware/AdminAuth.js";
import { Router } from "express";
import { addProduct , getProducts, updateProduct, updateStock, deleteProduct } from "../controllers/addProduct.js";
const route = Router();

route.post("/add", isAdminLogin, management, addProduct);
route.get("/all", getProducts);
route.put("/update/:productId", isAdminLogin, management, updateProduct);
route.patch("/update-stock/:productId", isAdminLogin, management, updateStock);
route.delete("/delete/:productId", isAdminLogin, management, deleteProduct);


export default route;