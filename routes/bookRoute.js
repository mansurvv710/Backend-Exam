const express = require("express");
const router = express.Router();
const bookController = require("../controller/bookController");
const validateId = require("../middleware/validateId");
const { authenticate, authorize } = require("../middleware/auth");

router.param("id", validateId);

/**
 * @swagger
 * /api/books:
 *   post:
 *     tags: [Kitoblar]
 *     summary: Kitob qo'shish
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/BookInput'
 *     responses:
 *       201:
 *         description: Kitob yaratildi
 *       400:
 *         description: Noto'g'ri ma'lumot
 *       401:
 *         description: Avval tizimga kiring
 *       403:
 *         description: Ruxsat yetarli emas
 *       404:
 *         description: Muallif topilmadi
 */
router.post("/books", authenticate, authorize("admin", "librarian"), bookController.createBook);

/**
 * @swagger
 * /api/books:
 *   get:
 *     tags: [Kitoblar]
 *     summary: Barcha kitoblar
 *     responses:
 *       200:
 *         description: Kitoblar ro'yxati
 */
router.get("/books", bookController.getBooks);

/**
 * @swagger
 * /api/books/{id}:
 *   get:
 *     tags: [Kitoblar]
 *     summary: Bitta kitob
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Kitob ma'lumotlari
 *       400:
 *         description: Noto'g'ri ID
 *       404:
 *         description: Kitob topilmadi
 */
router.get("/books/:id", bookController.getBookById);

/**
 * @swagger
 * /api/books/{id}:
 *   put:
 *     tags: [Kitoblar]
 *     summary: Kitobni tahrirlash
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/BookInput'
 *     responses:
 *       200:
 *         description: Kitob yangilandi
 *       400:
 *         description: Noto'g'ri ID yoki ma'lumot
 *       401:
 *         description: Avval tizimga kiring
 *       403:
 *         description: Ruxsat yetarli emas
 *       404:
 *         description: Kitob yoki muallif topilmadi
 */
router.put("/books/:id", authenticate, authorize("admin", "librarian"), bookController.updateBook);

/**
 * @swagger
 * /api/books/{id}:
 *   delete:
 *     tags: [Kitoblar]
 *     summary: Kitobni o'chirish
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
 *         description: Kitob o'chirildi
 *       400:
 *         description: Noto'g'ri ID
 *       401:
 *         description: Avval tizimga kiring
 *       403:
 *         description: Ruxsat yetarli emas
 *       404:
 *         description: Kitob topilmadi
 */
router.delete("/books/:id", authenticate, authorize("admin", "librarian"), bookController.deleteBook);

module.exports = router;
