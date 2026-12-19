require("dotenv").config();

const { sequelize, Author, Book, User } = require("./model");
const { checkEnv, dbEnv } = require("./config/env");

const authors = [
    { name: "Alisher Navoiy", country: "O'zbekiston", birthYear: 1441 },
    { name: "Abdulla Qodiriy", country: "O'zbekiston", birthYear: 1894 },
    { name: "Chingiz Aytmatov", country: "Qirg'iziston", birthYear: 1928 },
    { name: "O'tkir Hoshimov", country: "O'zbekiston", birthYear: 1941 }
];

const books = [
    { title: "Xamsa", genre: "Doston", year: 1483, price: 120000, author: "Alisher Navoiy" },
    { title: "Mehrobdan chayon", genre: "Roman", year: 1929, price: 85000, author: "Abdulla Qodiriy" },
    { title: "O'tkan kunlar", genre: "Roman", year: 1925, price: 95000, author: "Abdulla Qodiriy" },
    { title: "Plaxa", genre: "Qissa", year: 1979, price: 70000, author: "Chingiz Aytmatov" },
    { title: "Dunyoning ishlari", genre: "Qissa", year: 1982, price: 75000, author: "O'tkir Hoshimov" }
];

const seed = async () => {
    checkEnv([...dbEnv, "ADMIN_EMAIL", "ADMIN_PASSWORD"]);

    try {
        await sequelize.sync();

        const adminEmail = process.env.ADMIN_EMAIL;
        const adminPassword = process.env.ADMIN_PASSWORD;
        const authorIds = {};

        for (const data of authors) {
            const [author] = await Author.findOrCreate({
                where: { name: data.name },
                defaults: data
            });
            authorIds[author.name] = author.id;
        }

        for (const data of books) {
            const { author, ...book } = data;
            const authorId = authorIds[author];
            await Book.findOrCreate({
                where: { title: book.title, authorId },
                defaults: { ...book, authorId }
            });
        }

        const admin = await User.findOne({ where: { email: adminEmail } });
        if (!admin) {
            await User.create({
                name: "Admin",
                email: adminEmail,
                password: adminPassword,
                role: "admin"
            });
            console.log("Admin yaratildi:", adminEmail);
        }

        console.log("Seed tugadi");
    } catch (error) {
        console.error("Seed xatosi:", error.message);
        process.exitCode = 1;
    } finally {
        await sequelize.close();
    }
};

seed();
