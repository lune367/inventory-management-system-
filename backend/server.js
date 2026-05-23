import express from "express";
import cors from "cors";
import { connectDB } from "./config/db.js";
import authRoutes        from "./routes/authRoutes.js";
import productRoutes     from "./routes/productRoutes.js";
import transactionRoutes from "./routes/transactionRoutes.js";
import userRoutes        from "./routes/userRoutes.js";
import supplierRoutes    from "./routes/supplierRoutes.js";

const app = express();

app.use(cors());            // allow frontend to call backend
app.use(express.json());    // middleware for req.body

// Public — no token needed
app.use("/auth",        authRoutes);

// Protected — token required (handled inside each route file)
app.use("/product",     productRoutes);
app.use("/transaction", transactionRoutes);
app.use("/user",        userRoutes);
app.use("/supplier",    supplierRoutes);

app.listen(5001, () => {
    console.log("server started on PORT:5001");
});
