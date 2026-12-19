const Joi = require("joi");
const { validate } = require("./messages");

const validateBook = (data) => {
    const schema = {
        title: Joi.string().trim().min(2).required().label("Kitob nomi"),
        genre: Joi.string().trim().min(2).optional().allow("", null).label("Janr"),
        year: Joi.number().integer().min(1000).max(new Date().getFullYear()).optional().allow(null).label("Yil"),
        price: Joi.number().min(0).optional().label("Narx"),
        authorId: Joi.number().integer().required().label("Muallif ID")
    };

    return validate(schema, data);
};

module.exports = { validateBook };
