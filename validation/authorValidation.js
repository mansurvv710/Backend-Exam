const Joi = require("joi");
const { validate } = require("./messages");

const validateAuthor = (data) => {
    const schema = {
        name: Joi.string().trim().min(3).required().label("Muallif ismi"),
        country: Joi.string().trim().min(2).optional().allow("", null).label("Davlat"),
        birthYear: Joi.number().integer().min(1000).max(new Date().getFullYear()).optional().allow(null).label("Tug'ilgan yil")
    };

    return validate(schema, data);
};

module.exports = { validateAuthor };
