const jwt = require("jsonwebtoken");

const getTokenFromHeader = (authHeader) => {
    if (!authHeader) return null;
    if (authHeader.startsWith("Bearer ")) {
        return authHeader.slice(7);
    }
    return authHeader;
};

const authMiddleware = (req, res, next) => {
    const token = getTokenFromHeader(req.headers.authorization);

    if (!token) {
        req.user = { email: "guest" };
        return next();
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next();
    } catch (error) {
        return res.status(401).send({ status: "error", error: "Invalid Token" });
    }
};

const strictAuthMiddleware = (req, res, next) => {
    const token = getTokenFromHeader(req.headers.authorization);
    if (!token) {
        return res.status(401).send({ status: "error", error: "Unauthorized" });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next();
    } catch (error) {
        return res.status(401).send({ status: "error", error: "Invalid Token" });
    }
};

module.exports = { authMiddleware, strictAuthMiddleware };
