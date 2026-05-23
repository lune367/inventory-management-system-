import { connectDB } from "../config/db.js";

export async function getProduct(req, res) {
    try {
        const q = "SELECT * FROM product";
        const [data] = await connectDB.query(q);
        res.status(200).json(data);
    } catch (error) {
        res.status(500).json({ message: "Error fetching products", error: error.message });
    }
}

export async function searchProduct(req, res) {
    try {
        const { name, category, minPrice, maxPrice } = req.query;

        let q = "SELECT * FROM product WHERE 1=1";
        const values = [];

        if (name) {
            q += " AND name LIKE ?";
            values.push(`%${name}%`);
        }
        if (category) {
            q += " AND category = ?";
            values.push(category);
        }
        if (minPrice) {
            q += " AND price >= ?";
            values.push(minPrice);
        }
        if (maxPrice) {
            q += " AND price <= ?";
            values.push(maxPrice);
        }

        const [data] = await connectDB.query(q, values);
        res.status(200).json(data);
    } catch (error) {
        res.status(500).json({ message: "Error searching products", error: error.message });
    }
}

export async function addProduct(req, res) {
    try {
        const q = "INSERT INTO product(`name`,`price`,`quantity`,`MinStockLevel`,`category`) VALUES (?)";
        const values = [
            req.body.name,
            req.body.price,
            req.body.quantity,      // allowed on initial add only
            req.body.MinStockLevel,
            req.body.category
        ];
        const [data] = await connectDB.query(q, [values]);
        return res.status(201).json({ message: "Product added successfully", productID: data.insertId });
    } catch (error) {
        return res.status(500).json({ message: "Error adding product", error: error.message });
    }
}

export async function updateProduct(req, res) {
    try {
        const prdtID = req.params.id;
        const fields = [];
        const values = [];

        // ❌ quantity is intentionally excluded — only changes via transactions
        if (req.body.name !== undefined) { fields.push("name=?"); values.push(req.body.name); }
        if (req.body.price !== undefined) { fields.push("price=?"); values.push(req.body.price); }
        if (req.body.MinStockLevel !== undefined) { fields.push("MinStockLevel=?"); values.push(req.body.MinStockLevel); }
        if (req.body.category !== undefined) { fields.push("category=?"); values.push(req.body.category); }

        if (fields.length === 0) {
            return res.status(400).json({ message: "No valid fields to update. Note: quantity can only be changed via transactions." });
        }

        const q = `UPDATE product SET ${fields.join(", ")} WHERE productID=?`;
        values.push(prdtID);

        const [result] = await connectDB.query(q, values);
        return res.status(200).json({ message: "Product updated successfully", affectedRows: result.affectedRows });
    } catch (error) {
        return res.status(500).json({ message: "Error updating product", error: error.message });
    }
}

export async function deleteProduct(req, res) {
    try {
        const prdtID = req.params.id;
        const q = "DELETE FROM product WHERE productID=?";
        const [data] = await connectDB.query(q, [prdtID]);
        res.status(200).json(data);
    } catch (error) {
        res.status(500).json({ message: "Error deleting product", error: error.message });
    }
}
