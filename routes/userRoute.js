const express = require("express");
const router = express.Router();
const userController = require("../controller/userController");
const validateId = require("../middleware/validateId");
const validate = require("../middleware/validate");
const { authenticate, authorize } = require("../middleware/auth");
const { buildRegisterSchema, buildLoginSchema } = require("../validation/schemas");

router.param("id", validateId);

/**
 * @swagger
 * /api/users/register:
 *   post:
 *     tags: [Foydalanuvchilar]
 *     summary: Yangi hisob ochish
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RegisterInput'
 *     responses:
 *       201:
 *         description: Foydalanuvchi ro'yxatdan o'tdi
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       409:
 *         description: Email allaqachon band
 */
router.post("/users/register", validate(buildRegisterSchema), userController.registerUser);

/**
 * @swagger
 * /api/users/login:
 *   post:
 *     tags: [Foydalanuvchilar]
 *     summary: Email va parol bilan kirish
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/LoginInput'
 *     responses:
 *       200:
 *         description: JWT token va foydalanuvchi ma'lumotlari
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         description: Email yoki parol xato
 */
router.post("/users/login", validate(buildLoginSchema), userController.loginUser);

/**
 * @swagger
 * /api/users/me:
 *   get:
 *     tags: [Foydalanuvchilar]
 *     summary: Tizimga kirgan foydalanuvchi
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Foydalanuvchi profili
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
router.get("/users/me", authenticate, userController.getMe);

/**
 * @swagger
 * /api/users:
 *   get:
 *     tags: [Foydalanuvchilar]
 *     summary: Foydalanuvchilar ro'yxati (faqat admin)
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Barcha foydalanuvchilar
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 */
router.get("/users", authenticate, authorize("admin"), userController.getUsers);

/**
 * @swagger
 * /api/users/{id}:
 *   get:
 *     tags: [Foydalanuvchilar]
 *     summary: ID bo'yicha foydalanuvchi (faqat admin)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/Id'
 *     responses:
 *       200:
 *         description: Foydalanuvchi ma'lumotlari
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       404:
 *         $ref: '#/components/responses/UserNotFound'
 */
router.get("/users/:id", authenticate, authorize("admin"), userController.getUserById);

/**
 * @swagger
 * /api/users/{id}:
 *   delete:
 *     tags: [Foydalanuvchilar]
 *     summary: Foydalanuvchini o'chirish (faqat admin)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/Id'
 *     responses:
 *       200:
 *         description: Foydalanuvchi o'chirildi
 *       400:
 *         description: Noto'g'ri ID yoki o'zini o'chirishga urinish
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       404:
 *         $ref: '#/components/responses/UserNotFound'
 */
router.delete("/users/:id", authenticate, authorize("admin"), userController.deleteUser);

module.exports = router;
