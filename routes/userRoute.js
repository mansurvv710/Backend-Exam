const express = require("express");
const router = express.Router();
const userController = require("../controller/userController");
const validateId = require("../middleware/validateId");
const { authenticate, authorize } = require("../middleware/auth");

router.param("id", validateId);

/**
 * @swagger
 * /api/users/register:
 *   post:
 *     tags: [Foydalanuvchilar]
 *     summary: Ro'yxatdan o'tish
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RegisterInput'
 *     responses:
 *       201:
 *         description: Foydalanuvchi yaratildi
 *       400:
 *         description: Noto'g'ri ma'lumot
 *       409:
 *         description: Email allaqachon ro'yxatdan o'tgan
 */
router.post("/users/register", userController.registerUser);

/**
 * @swagger
 * /api/users/login:
 *   post:
 *     tags: [Foydalanuvchilar]
 *     summary: Tizimga kirish
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/LoginInput'
 *     responses:
 *       200:
 *         description: Token qaytarildi
 *       400:
 *         description: Noto'g'ri ma'lumot
 *       401:
 *         description: Email yoki parol xato
 */
router.post("/users/login", userController.loginUser);

/**
 * @swagger
 * /api/users/me:
 *   get:
 *     tags: [Foydalanuvchilar]
 *     summary: Joriy foydalanuvchi
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Foydalanuvchi ma'lumotlari
 *       401:
 *         description: Avval tizimga kiring
 */
router.get("/users/me", authenticate, userController.getMe);

/**
 * @swagger
 * /api/users:
 *   get:
 *     tags: [Foydalanuvchilar]
 *     summary: Barcha foydalanuvchilar
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Foydalanuvchilar ro'yxati
 *       401:
 *         description: Avval tizimga kiring
 */
router.get("/users", authenticate, userController.getUsers);

/**
 * @swagger
 * /api/users/{id}:
 *   get:
 *     tags: [Foydalanuvchilar]
 *     summary: Bitta foydalanuvchi
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Foydalanuvchi ma'lumotlari
 *       400:
 *         description: Noto'g'ri ID
 *       401:
 *         description: Avval tizimga kiring
 *       404:
 *         description: Foydalanuvchi topilmadi
 */
router.get("/users/:id", authenticate, userController.getUserById);

/**
 * @swagger
 * /api/users/{id}:
 *   delete:
 *     tags: [Foydalanuvchilar]
 *     summary: Foydalanuvchini o'chirish
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Foydalanuvchi o'chirildi
 *       400:
 *         description: Noto'g'ri ID yoki o'zini o'chirish
 *       401:
 *         description: Avval tizimga kiring
 *       403:
 *         description: Ruxsat yetarli emas
 *       404:
 *         description: Foydalanuvchi topilmadi
 */
router.delete("/users/:id", authenticate, authorize("admin"), userController.deleteUser);

module.exports = router;
