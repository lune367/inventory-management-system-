import express from "express";
import { getTransactions, getTransactionById, addTransaction } from "../controllers/transactionController.js";
import { verifyToken } from "../middleware/authMiddleware.js";

const router = express.Router();

// Read only — anyone logged in can view
router.get("/view",        verifyToken, getTransactions);
router.get("/view/:id",    verifyToken, getTransactionById);

// Both admin and staff can create transactions (stock IN/OUT)
router.post("/add",        verifyToken, addTransaction);

// ❌ No PUT — transactions are immutable records
// ❌ No DELETE — transactions are immutable records

export default router;
