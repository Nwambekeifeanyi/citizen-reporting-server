import jwt from "jsonwebtoken";

export const checkUser = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization || "";
        const bearerToken = authHeader.startsWith("Bearer ")
            ? authHeader.slice(7).trim()
            : null;
        const cookieToken = req.cookies && req.cookies.jwt ? req.cookies.jwt : null;
        const token = bearerToken || cookieToken;

        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Authentication required",
                redirectTo: "/auth/user-logout"
            });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded.id || decoded._id || decoded.userId || decoded;
        return next();
    } catch (err) {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired token",
            redirectTo: "/auth/user-logout"
        });
    }
};