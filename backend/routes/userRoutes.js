import express from "express";
import { deleteUser, getUsers, updateUser } from "../controllers/userController.js";
import { verifyToken, authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

// Only admin can manage users
router.get("/view",           verifyToken, authorizeRoles("admin"), getUsers);
router.put("/update/:id",     verifyToken, authorizeRoles("admin"), updateUser);
router.delete("/delete/:id",  verifyToken, authorizeRoles("admin"), deleteUser);

export default router;
