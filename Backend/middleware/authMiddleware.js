
const jwt = require("jsonwebtoken");
const User = require("../model/userSchema");


const protect = async (req, res, next) => {
    try {
        
        const token = req.cookies.token;

        if (!token) {
            const error = new Error("Not authorized, please login");
            error.statusCode = 401;
            throw error;
        }

        
        let decoded;

        try {
            decoded = jwt.verify(token, process.env.JWT_SECRET);
        } catch (err) {
            if (err.name === "TokenExpiredError") {
                const error = new Error(
                    "Token expired, please login again"
                );
                error.statusCode = 401;
                throw error;
            }

            const error = new Error("Invalid token");
            error.statusCode = 401;
            throw error;
        }

        
        const user = await User.findById(decoded.id);

        if (!user) {
            const error = new Error("User no longer exists");
            error.statusCode = 401;
            throw error;
        }

        
        req.user = user;

        next();

    } catch (error) {
        next(error);
    }
};


const authorizeRoles = (...roles) => {
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            const error = new Error(
                "Access denied: ADMIN role required"
            );
            error.statusCode = 403;
            return next(error);
        }

        next();
    };
};


const ownProfileOrAdmin = (req, res, next) => {

    const isOwner =
        req.user._id.toString() === req.params.id;

    const isAdmin = req.user.role === "ADMIN";

    if (!isOwner && !isAdmin) {
        const error = new Error(
            "Access denied: you can only access your own profile"
        );

        error.statusCode = 403;
        return next(error);
    }

    next();
};

module.exports = {
    protect,
    authorizeRoles,
    ownProfileOrAdmin
};
