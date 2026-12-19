require("dotenv").config();

const express = require("express");
const cors = require("cors");
const { sequelize } = require("./model");
const { checkEnv, appEnv } = require("./config/env");
const userRoutes = require("./routes/userRoute");
const authorRoutes = require("./routes/authorRoute");
const bookRoutes = require("./routes/bookRoute");
const { setupSwagger } = require("./swagger/swagger");

const app = express();

app.use(express.json());
app.use(cors({
    origin: (process.env.CORS_ORIGIN || "http://localhost:5173").split(",")
}));

app.use("/api", userRoutes);
app.use("/api", authorRoutes);
app.use("/api", bookRoutes);
setupSwagger(app);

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
    checkEnv(appEnv);

    try {
        await sequelize.sync();
        app.listen(PORT, () => {
            console.log(`Server ${PORT}-portda ishlayapti`);
        });
    } catch (error) {
        console.error("Server ishga tushmadi:", error.message);
        process.exit(1);
    }
};

start();
