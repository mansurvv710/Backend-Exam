const { validateBody } = require("../validation/schemas");

const validate = (buildSchema) => (req, res, next) => {
    const { error, value } = validateBody(buildSchema(), req.body);
    if (error) return res.status(400).json({ error: error.details[0].message });
    req.body = value;
    next();
};

module.exports = validate;
