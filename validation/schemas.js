const Joi = require("joi");

const messages = {
    "any.required": "{{#label}} majburiy",
    "string.base": "{{#label}} matn bo'lishi kerak",
    "string.empty": "{{#label}} bo'sh bo'lmasin",
    "string.min": "{{#label}} kamida {{#limit}} belgi bo'lsin",
    "string.email": "Email noto'g'ri kiritilgan",
    "number.base": "{{#label}} son bo'lishi kerak",
    "number.integer": "{{#label}} butun son bo'lsin",
    "number.min": "{{#label}} {{#limit}} dan kichik bo'lmasin",
    "number.max": "{{#label}} {{#limit}} dan katta bo'lmasin",
    "object.unknown": "{{#label}} maydoni ruxsat etilmagan"
};

const limits = {
    name: 3,
    title: 2,
    country: 2,
    genre: 2,
    password: 6,
    year: 1000,
    price: 0
};

const createSchema = (fields) =>
    Joi.object(fields)
        .label("So'rov tanasi")
        .required()
        .messages(messages);

const buildRegisterSchema = () => createSchema({
    name: Joi.string().trim().min(limits.name).required().label("Ism"),
    email: Joi.string().trim().lowercase().email().required().label("Email"),
    password: Joi.string().min(limits.password).required().label("Parol")
});

const buildLoginSchema = () => createSchema({
    email: Joi.string().trim().lowercase().email().required().label("Email"),
    password: Joi.string().required().label("Parol")
});

const buildAuthorSchema = () => createSchema({
    name: Joi.string().trim().min(limits.name).required().label("Muallif ismi"),
    country: Joi.string().trim().min(limits.country).optional().allow("", null).label("Davlat"),
    birthYear: Joi.number()
        .integer()
        .min(limits.year)
        .max(new Date().getFullYear())
        .optional()
        .allow(null)
        .label("Tug'ilgan yil")
});

const buildBookSchema = () => createSchema({
    title: Joi.string().trim().min(limits.title).required().label("Kitob nomi"),
    genre: Joi.string().trim().min(limits.genre).optional().allow("", null).label("Janr"),
    year: Joi.number()
        .integer()
        .min(limits.year)
        .max(new Date().getFullYear())
        .optional()
        .allow(null)
        .label("Yil"),
    price: Joi.number().min(limits.price).optional().label("Narx"),
    authorId: Joi.number().integer().min(1).required().label("Muallif ID")
});

const validateBody = (schema, data) =>
    schema.validate(data, {
        errors: { wrap: { label: false } }
    });

module.exports = {
    limits,
    buildRegisterSchema,
    buildLoginSchema,
    buildAuthorSchema,
    buildBookSchema,
    validateBody
};
