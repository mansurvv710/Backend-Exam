const dbEnv = ["DB_NAME", "DB_USER", "DB_PASSWORD", "DB_HOST", "DB_PORT"];
const appEnv = [...dbEnv, "JWT_SECRET"];

const checkEnv = (keys) => {
    const missing = keys.filter((key) => !process.env[key]);
    if (missing.length) {
        console.error("Yetishmayotgan .env kalitlari:", missing.join(", "));
        process.exit(1);
    }
};

module.exports = { checkEnv, dbEnv, appEnv };
