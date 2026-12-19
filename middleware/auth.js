const jwt = require("jsonwebtoken");
const { User } = require("../model");

const authenticate = async (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ error: "Avval tizimga kiring" });
    }

    const token = authHeader.split(" ")[1];

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findByPk(decoded.id);
        if (!user) {
            return res.status(401).json({ error: "Foydalanuvchi topilmadi, qaytadan kiring" });
        }
        req.user = user;
        next();
    } catch (error) {
        return res.status(401).json({ error: "Sessiya muddati tugagan, qaytadan kiring" });
    }
};

const authorize = (...roles) => {
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({ error: "Ruxsat yetarli emas" });
        }
        next();
    };
};

module.exports = { authenticate, authorize };
