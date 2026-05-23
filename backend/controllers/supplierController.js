import { connectDB } from "../config/db.js";

// GET all suppliers
export async function getSuppliers(req, res) {
    try {
        const [data] = await connectDB.query("SELECT * FROM supplier");
        res.status(200).json(data);
    } catch (error) {
        res.status(500).json({ message: "Error fetching suppliers", error: error.message });
    }
}

// POST /supplier/add
export async function addSupplier(req, res) {
    try {
        const { SupplierName, Phone, address } = req.body;

        if (!SupplierName) {
            return res.status(400).json({ message: "SupplierName is required" });
        }

        const [data] = await connectDB.query(
            "INSERT INTO supplier(`SupplierName`,`Phone`,`address`) VALUES (?,?,?)",
            [SupplierName, Phone || null, address || null]
        );

        return res.status(201).json({
            message: "Supplier added successfully",
            supplierID: data.insertId
        });

    } catch (error) {
        return res.status(500).json({ message: "Error adding supplier", error: error.message });
    }
}

// PUT /supplier/update/:id
export async function updateSupplier(req, res) {
    try {
        const supplierID = req.params.id;
        const fields = [];
        const values = [];

        if (req.body.SupplierName !== undefined) { fields.push("SupplierName=?"); values.push(req.body.SupplierName); }
        if (req.body.Phone !== undefined)         { fields.push("Phone=?");        values.push(req.body.Phone); }
        if (req.body.address !== undefined)       { fields.push("address=?");      values.push(req.body.address); }

        if (fields.length === 0) {
            return res.status(400).json({ message: "No fields provided to update" });
        }

        const q = `UPDATE supplier SET ${fields.join(", ")} WHERE supplierID=?`;
        values.push(supplierID);

        const [result] = await connectDB.query(q, values);
        return res.status(200).json({
            message: "Supplier updated successfully",
            affectedRows: result.affectedRows
        });

    } catch (error) {
        return res.status(500).json({ message: "Error updating supplier", error: error.message });
    }
}

// DELETE /supplier/delete/:id
export async function deleteSupplier(req, res) {
    try {
        const supplierID = req.params.id;
        const [data] = await connectDB.query(
            "DELETE FROM supplier WHERE supplierID=?", [supplierID]
        );
        res.status(200).json({
            message: "Supplier deleted successfully",
            affectedRows: data.affectedRows
        });

    } catch (error) {
        res.status(500).json({ message: "Error deleting supplier", error: error.message });
    }
}
