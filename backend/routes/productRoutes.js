import express from "express";
import { addProduct, deleteProduct, getProduct, updateProduct, searchProduct } from "../controllers/productController.js";
import { verifyToken, authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

// Anyone logged in can view and search
router.get("/view",               verifyToken, getProduct);
router.get("/search",             verifyToken, searchProduct);

// Only admin can add, update, delete
router.post("/add",               verifyToken, authorizeRoles("admin"), addProduct);
router.put("/update/:id",         verifyToken, authorizeRoles("admin"), updateProduct);
router.delete("/delete/:id",      verifyToken, authorizeRoles("admin"), deleteProduct);

export default router;
