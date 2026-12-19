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

const validate = (schema, data) => Joi.object(schema).label("So'rov tanasi").required().messages(messages).validate(data, {
    errors: { wrap: { label: false } }
});

module.exports = { validate };
