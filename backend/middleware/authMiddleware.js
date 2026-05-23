import jwt from "jsonwebtoken";

// Verifies the JWT token on every protected route
export function verifyToken(req, res, next) {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1]; // Bearer <token>

    if (!token) {
        return res.status(401).json({ message: "Access denied. No token provided." });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded; // { userID, userName, userRole }
        next();
    } catch (error) {
        return res.status(403).json({ message: "Invalid or expired token." });
    }
}

// Role-based access — pass allowed roles as array
// Usage: authorizeRoles("admin")  or  authorizeRoles("admin", "staff")
export function authorizeRoles(...roles) {
    return (req, res, next) => {
        if (!roles.includes(req.user.userRole)) {
            return res.status(403).json({
                message: `Access denied. Required role: ${roles.join(" or ")}`
            });
        }
        next();
    };
}
