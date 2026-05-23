import express from "express";
import { addSupplier, deleteSupplier, getSuppliers, updateSupplier } from "../controllers/supplierController.js";
import { verifyToken, authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

// Anyone logged in can view
router.get("/view",           verifyToken, getSuppliers);

// Only admin can modify
router.post("/add",           verifyToken, authorizeRoles("admin"), addSupplier);
router.put("/update/:id",     verifyToken, authorizeRoles("admin"), updateSupplier);
router.delete("/delete/:id",  verifyToken, authorizeRoles("admin"), deleteSupplier);

export default router;
