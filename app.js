require("dotenv").config();

const express = require("express");
const cors = require("cors");
const { sequelize } = require("./model");
const ensureAdmin = require("./config/admin");
const userRoutes = require("./routes/userRoute");
const authorRoutes = require("./routes/authorRoute");
const bookRoutes = require("./routes/bookRoute");
const { setupSwagger } = require("./swagger/swagger");

const requiredEnv = [
    "DB_NAME",
    "DB_USER",
    "DB_PASSWORD",
    "DB_HOST",
    "DB_PORT",
    "JWT_SECRET",
    "JWT_EXPIRES_IN",
    "CORS_ORIGIN"
];

const app = express();

app.use(express.json());
app.use(cors({
    origin: process.env.CORS_ORIGIN
}));

app.use((req, res, next) => {
    const startedAt = Date.now();
    res.on("finish", () => {
        console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${Date.now() - startedAt}ms`);
    });
    next();
});

app.use("/api", userRoutes);
app.use("/api", authorRoutes);
app.use("/api", bookRoutes);
setupSwagger(app);

app.use((req, res) => {
    res.status(404).json({ error: "Route topilmadi" });
});

app.use((err, req, res, next) => {
    if (err.type === "entity.parse.failed") {
        return res.status(400).json({ error: "Noto'g'ri JSON" });
    }
    if (err.name === "SequelizeUniqueConstraintError") {
        const field = err.errors?.[0]?.path;
        const message = field === "email"
            ? "Bu email allaqachon ro'yxatdan o'tgan"
            : "Bunday ma'lumot allaqachon mavjud";
        return res.status(409).json({ error: message });
    }
    console.error(err);
    res.status(500).json({ error: "Serverda xatolik yuz berdi" });
});

const PORT = process.env.PORT || 3001;

const start = async () => {
    try {
        const missing = requiredEnv.filter((key) => !process.env[key]);
        if (missing.length) {
            throw new Error(`.env da yetishmayotgan kalitlar: ${missing.join(", ")}`);
        }

        await sequelize.sync();
        await ensureAdmin();

        app.listen(PORT, () => {
            console.log(`Server ${PORT}-portda ishlayapti`);
        });
    } catch (error) {
        console.error("Server ishga tushmadi:", error.message);
        process.exit(1);
    }
};

start();
