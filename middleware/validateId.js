const validateId = (req, res, next, id) => {
    const value = Number(id);
    if (!Number.isInteger(value) || value <= 0) {
        return res.status(400).json({ error: "Noto'g'ri ID" });
    }
    req.params.id = value;
    next();
};

module.exports = validateId;
