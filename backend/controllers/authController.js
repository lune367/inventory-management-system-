import { connectDB } from "../config/db.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

// POST /auth/register
export async function register(req, res) {
    try {
        const { userName, password, userRole } = req.body;

        if (!userName || !password || !userRole) {
            return res.status(400).json({ message: "userName, password and userRole are required" });
        }

        // Check if username already exists
        const [existing] = await connectDB.query(
            "SELECT userID FROM users WHERE userName = ?", [userName]
        );
        if (existing.length > 0) {
            return res.status(409).json({ message: "Username already taken" });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        const [result] = await connectDB.query(
            "INSERT INTO users (userName, password, userRole) VALUES (?, ?, ?)",
            [userName, hashedPassword, userRole]
        );

        return res.status(201).json({
            message: "User registered successfully",
            userID: result.insertId
        });

    } catch (error) {
        return res.status(500).json({
            message: "Error registering user",
            error: error.message
        });
    }
}

// POST /auth/login
export async function login(req, res) {
    try {
        const { userName, password } = req.body;

        if (!userName || !password) {
            return res.status(400).json({ message: "userName and password are required" });
        }

        // Find user
        const [rows] = await connectDB.query(
            "SELECT * FROM users WHERE userName = ?", [userName]
        );
        if (rows.length === 0) {
            return res.status(401).json({ message: "Invalid username or password" });
        }

        const user = rows[0];

        // Check password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ message: "Invalid username or password" });
        }

        // Sign JWT
        const token = jwt.sign(
            { userID: user.userID, userName: user.userName, userRole: user.userRole },
            process.env.JWT_SECRET,
            { expiresIn: "8h" }
        );

        return res.status(200).json({
            message: "Login successful",
            token,
            user: {
                userID: user.userID,
                userName: user.userName,
                userRole: user.userRole
            }
        });

    } catch (error) {
        return res.status(500).json({
            message: "Error logging in",
            error: error.message
        });
    }
}
