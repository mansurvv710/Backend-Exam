const Joi = require("joi");
const { validate } = require("./messages");

const validateUser = (data) => {
    const schema = {
        name: Joi.string().trim().min(3).required().label("Ism"),
        email: Joi.string().trim().lowercase().email().required().label("Email"),
        password: Joi.string().min(6).required().label("Parol")
    };

    return validate(schema, data);
};

const validateLogin = (data) => {
    const schema = {
        email: Joi.string().trim().lowercase().email().required().label("Email"),
        password: Joi.string().min(6).required().label("Parol")
    };

    return validate(schema, data);
};

module.exports = { validateUser, validateLogin };
