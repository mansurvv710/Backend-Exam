module.exports = (sequelize, DataTypes) => {
    const Book = sequelize.define("Book", {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true
        },
        title: {
            type: DataTypes.STRING,
            allowNull: false
        },
        genre: {
            type: DataTypes.STRING,
            allowNull: true
        },
        year: {
            type: DataTypes.INTEGER,
            allowNull: true
        },
        price: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false,
            defaultValue: 0,
            get() {
                return parseFloat(this.getDataValue("price"));
            }
        },
        authorId: {
            type: DataTypes.INTEGER,
            allowNull: false
        }
    });

    return Book;
};
