const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { User } = require("../model");
const { validateUser, validateLogin } = require("../validation/userValidation");

exports.registerUser = async (req, res) => {
    const { error, value } = validateUser(req.body);
    if (error) return res.status(400).json({ error: error.details[0].message });

    const { name, email, password } = value;

    const existing = await User.findOne({ where: { email } });
    if (existing) return res.status(409).json({ error: "Bu email allaqachon ro'yxatdan o'tgan" });

    const user = await User.create({ name, email, password });
    res.status(201).json({ message: "Ro'yxatdan o'tdingiz", user });
};

exports.loginUser = async (req, res) => {
    const { error, value } = validateLogin(req.body);
    if (error) return res.status(400).json({ error: error.details[0].message });

    const { email, password } = value;

    const user = await User.findOne({ where: { email } });
    if (!user) return res.status(401).json({ error: "Email yoki parol xato" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ error: "Email yoki parol xato" });

    const token = jwt.sign(
        { id: user.id, email: user.email, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || "1d" }
    );
    res.status(200).json({ message: "Kirish muvaffaqiyatli", token, user });
};

exports.getMe = (req, res) => {
    res.status(200).json(req.user);
};

exports.getUsers = async (req, res) => {
    const users = await User.findAll({
        order: [["id", "ASC"]]
    });
    res.status(200).json(users);
};

exports.getUserById = async (req, res) => {
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ error: "Foydalanuvchi topilmadi" });
    res.status(200).json(user);
};

exports.deleteUser = async (req, res) => {
    const id = req.params.id;
    if (id === req.user.id) {
        return res.status(400).json({ error: "O'zingizni o'chira olmaysiz" });
    }

    const user = await User.findByPk(id);
    if (!user) return res.status(404).json({ error: "Foydalanuvchi topilmadi" });

    await user.destroy();
    res.status(200).json({ message: "Foydalanuvchi o'chirildi" });
};
