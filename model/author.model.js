module.exports = (sequelize, DataTypes) => {
    const Author = sequelize.define("Author", {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true
        },
        name: {
            type: DataTypes.STRING,
            allowNull: false
        },
        country: {
            type: DataTypes.STRING,
            allowNull: true
        },
        birthYear: {
            type: DataTypes.INTEGER,
            allowNull: true
        }
    });

    return Author;
};
