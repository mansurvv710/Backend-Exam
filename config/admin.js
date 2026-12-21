const bcrypt = require("bcryptjs");
const { User } = require("../model");

const ensureAdmin = async () => {
    if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD) return;

    const [admin, created] = await User.findOrCreate({
        where: { email: process.env.ADMIN_EMAIL },
        defaults: {
            name: "Admin",
            password: process.env.ADMIN_PASSWORD,
            role: "admin"
        }
    });

    if (created) {
        console.log(`Admin yaratildi: ${admin.email}`);
        return;
    }

    const updates = {};
    if (admin.role !== "admin") updates.role = "admin";

    const samePassword = await bcrypt.compare(process.env.ADMIN_PASSWORD, admin.password);
    if (!samePassword) updates.password = process.env.ADMIN_PASSWORD;

    if (Object.keys(updates).length) {
        await admin.update(updates);
        console.log(`Admin ma'lumotlari yangilandi: ${admin.email}`);
    }
};

module.exports = ensureAdmin;
