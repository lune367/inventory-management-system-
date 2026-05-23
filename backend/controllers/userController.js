import { connectDB } from "../config/db.js";
import bcrypt from "bcryptjs";

// GET all users (password excluded)
export async function getUsers(req, res) {
    try {
        const [data] = await connectDB.query(
            "SELECT userID, userName, userRole FROM users"
        );
        res.status(200).json(data);
    } catch (error) {
        res.status(500).json({ message: "Error fetching users", error: error.message });
    }
}

// PUT /user/update/:id
export async function updateUser(req, res) {
    try {
        const userID = req.params.id;
        const fields = [];
        const values = [];

        if (req.body.userName !== undefined) {
            fields.push("userName=?");
            values.push(req.body.userName);
        }

        if (req.body.userRole !== undefined) {
            fields.push("userRole=?");
            values.push(req.body.userRole);
        }

        // Hash password if being updated
        if (req.body.password !== undefined && req.body.password !== "") {
            const hashed = await bcrypt.hash(req.body.password, 10);
            fields.push("password=?");
            values.push(hashed);
        }

        if (fields.length === 0) {
            return res.status(400).json({ message: "No fields provided to update" });
        }

        const q = `UPDATE users SET ${fields.join(", ")} WHERE userID=?`;
        values.push(userID);

        const [result] = await connectDB.query(q, values);
        return res.status(200).json({
            message: "User updated successfully",
            affectedRows: result.affectedRows
        });

    } catch (error) {
        return res.status(500).json({ message: "Error updating user", error: error.message });
    }
}

// DELETE /user/delete/:id
export async function deleteUser(req, res) {
    try {
        const userID = req.params.id;

        // Prevent admin from deleting their own account
        if (parseInt(userID) === req.user.userID) {
            return res.status(400).json({ message: "You cannot delete your own account" });
        }

        const [data] = await connectDB.query(
            "DELETE FROM users WHERE userID=?", [userID]
        );
        res.status(200).json({
            message: "User deleted successfully",
            affectedRows: data.affectedRows
        });

    } catch (error) {
        res.status(500).json({ message: "Error deleting user", error: error.message });
    }
}
