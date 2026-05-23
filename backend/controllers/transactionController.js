import { connectDB } from "../config/db.js";

export async function getTransactions(req, res) {
    try {
        const q = `
            SELECT 
                t.transactionID,
                t.transactionDate,
                t.type,
                u.userName,
                s.SupplierName,
                td.detailID,
                td.productID,
                p.name  AS productName,
                td.UnitPrice,
                td.qty
            FROM transactions t
            LEFT JOIN users u ON t.userID = u.userID
            LEFT JOIN supplier s ON t.supplierID = s.supplierID
            LEFT JOIN transaction_detail td ON t.transactionID = td.transactionID
            LEFT JOIN product p ON td.productID = p.productID
            ORDER BY t.transactionID DESC
        `;

        const [rows] = await connectDB.query(q);

        const map = new Map();
        for (const row of rows) {
            if (!map.has(row.transactionID)) {
                map.set(row.transactionID, {
                    transactionID:   row.transactionID,
                    transactionDate: row.transactionDate,
                    type:            row.type,
                    userName:        row.userName,
                    supplierName:    row.SupplierName || null,
                    details:         []
                });
            }
            if (row.detailID) {
                map.get(row.transactionID).details.push({
                    detailID:    row.detailID,
                    productID:   row.productID,
                    productName: row.productName,
                    UnitPrice:   row.UnitPrice,
                    qty:         row.qty
                });
            }
        }

        res.status(200).json([...map.values()]);

    } catch (error) {
        res.status(500).json({ message: "Error fetching transactions", error: error.message });
    }
}

export async function getTransactionById(req, res) {
    try {
        const txID = req.params.id;

        const q = `
            SELECT 
                t.transactionID,
                t.transactionDate,
                t.type,
                u.userName,
                s.SupplierName,
                td.detailID,
                td.productID,
                p.name  AS productName,
                td.UnitPrice,
                td.qty
            FROM transactions t
            LEFT JOIN users u ON t.userID = u.userID
            LEFT JOIN supplier s ON t.supplierID = s.supplierID
            LEFT JOIN transaction_detail td ON t.transactionID = td.transactionID
            LEFT JOIN product p ON td.productID = p.productID
            WHERE t.transactionID = ?
        `;

        const [rows] = await connectDB.query(q, [txID]);

        if (rows.length === 0) {
            return res.status(404).json({ message: "Transaction not found" });
        }

        const transaction = {
            transactionID:   rows[0].transactionID,
            transactionDate: rows[0].transactionDate,
            type:            rows[0].type,
            userName:        rows[0].userName,
            supplierName:    rows[0].SupplierName || null,
            details: rows.filter(r => r.detailID).map(r => ({
                detailID:    r.detailID,
                productID:   r.productID,
                productName: r.productName,
                UnitPrice:   r.UnitPrice,
                qty:         r.qty
            }))
        };

        res.status(200).json(transaction);

    } catch (error) {
        res.status(500).json({ message: "Error fetching transaction", error: error.message });
    }
}

/*
  POST /transaction/add
  Body:
  {
    "type": "IN" | "OUT",
    "userID": 1,
    "supplierID": 2,   <- required for IN, omit/null for OUT
    "details": [
      { "productID": 1, "UnitPrice": 100, "qty": 5 }
    ]
  }
*/
export async function addTransaction(req, res) {
    const { type, userID, details } = req.body;
    // safely parse supplierID — treat 0, "", null, undefined all as null
    const supplierID = req.body.supplierID ? +req.body.supplierID : null;

    if (!type || !userID || !Array.isArray(details) || details.length === 0) {
        return res.status(400).json({
            message: "type, userID, and a non-empty details array are required"
        });
    }

    if (type === "IN" && !supplierID) {
        return res.status(400).json({
            message: "supplierID is required for Stock IN transactions"
        });
    }

    // OUT transactions must not have a supplier
    const finalSupplierID = type === "OUT" ? null : supplierID;

    const conn = await connectDB.getConnection();

    try {
        await conn.beginTransaction();

        const [txResult] = await conn.query(
            "INSERT INTO transactions(`transactionDate`,`type`,`userID`,`supplierID`) VALUES (NOW(),?,?,?)",
            [type, userID, finalSupplierID]
        );
        const transactionID = txResult.insertId;

        for (const item of details) {
            const { productID, UnitPrice, qty } = item;

            if (!productID || !UnitPrice || !qty) {
                throw new Error("Each detail needs productID, UnitPrice, and qty");
            }

            await conn.query(
                "INSERT INTO transaction_detail(`transactionID`,`productID`,`UnitPrice`,`qty`) VALUES (?,?,?,?)",
                [transactionID, productID, UnitPrice, qty]
            );

            if (type === "IN") {
                await conn.query(
                    "UPDATE product SET quantity = quantity + ? WHERE productID = ?",
                    [qty, productID]
                );
            } else {
                const [[product]] = await conn.query(
                    "SELECT quantity FROM product WHERE productID = ?", [productID]
                );

                if (!product) throw new Error(`Product ${productID} not found`);
                if (product.quantity < qty) {
                    throw new Error(
                        `Insufficient stock for product ${productID}. Available: ${product.quantity}, Requested: ${qty}`
                    );
                }

                await conn.query(
                    "UPDATE product SET quantity = quantity - ? WHERE productID = ?",
                    [qty, productID]
                );
            }
        }

        await conn.commit();
        return res.status(201).json({ message: "Transaction added successfully", transactionID });

    } catch (error) {
        await conn.rollback();
        return res.status(500).json({
            message: "Transaction failed, all changes rolled back",
            error: error.message
        });
    } finally {
        conn.release();
    }
}
