const Sequelize = require("sequelize");
const sequelize = require("../config/database");

const User = require("./user.model")(sequelize, Sequelize);
const Author = require("./author.model")(sequelize, Sequelize);
const Book = require("./book.model")(sequelize, Sequelize);

Author.hasMany(Book, {
    foreignKey: "authorId",
    as: "books",
    onDelete: "CASCADE",
    hooks: true
});
Book.belongsTo(Author, {
    foreignKey: "authorId",
    as: "author"
});

module.exports = { User, Author, Book, sequelize };
