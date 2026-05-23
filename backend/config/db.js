import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

let connectDB;

try {
    connectDB = mysql.createPool({      // createPool instead of createConnection
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME,
    });

    console.log("MySQL pool created");

} catch (error) {
    console.error("Error creating MySQL pool:", error.message);
    process.exit(1);
}

export { connectDB };
