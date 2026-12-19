const express = require("express");
const router = express.Router();
const authorController = require("../controller/authorController");
const validateId = require("../middleware/validateId");
const { authenticate, authorize } = require("../middleware/auth");

router.param("id", validateId);

/**
 * @swagger
 * /api/authors:
 *   post:
 *     tags: [Mualliflar]
 *     summary: Muallif qo'shish
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/AuthorInput'
 *     responses:
 *       201:
 *         description: Muallif yaratildi
 *       400:
 *         description: Noto'g'ri ma'lumot
 *       401:
 *         description: Avval tizimga kiring
 *       403:
 *         description: Ruxsat yetarli emas
 */
router.post("/authors", authenticate, authorize("admin", "librarian"), authorController.createAuthor);

/**
 * @swagger
 * /api/authors:
 *   get:
 *     tags: [Mualliflar]
 *     summary: Barcha mualliflar
 *     responses:
 *       200:
 *         description: Mualliflar ro'yxati
 */
router.get("/authors", authorController.getAuthors);

/**
 * @swagger
 * /api/authors/{id}:
 *   get:
 *     tags: [Mualliflar]
 *     summary: Bitta muallif
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Muallif ma'lumotlari
 *       400:
 *         description: Noto'g'ri ID
 *       404:
 *         description: Muallif topilmadi
 */
router.get("/authors/:id", authorController.getAuthorById);

/**
 * @swagger
 * /api/authors/{id}:
 *   put:
 *     tags: [Mualliflar]
 *     summary: Muallifni tahrirlash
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
 *             $ref: '#/components/schemas/AuthorInput'
 *     responses:
 *       200:
 *         description: Muallif yangilandi
 *       400:
 *         description: Noto'g'ri ID yoki ma'lumot
 *       401:
 *         description: Avval tizimga kiring
 *       403:
 *         description: Ruxsat yetarli emas
 *       404:
 *         description: Muallif topilmadi
 */
router.put("/authors/:id", authenticate, authorize("admin", "librarian"), authorController.updateAuthor);

/**
 * @swagger
 * /api/authors/{id}:
 *   delete:
 *     tags: [Mualliflar]
 *     summary: Muallifni o'chirish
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
 *         description: Muallif o'chirildi
 *       400:
 *         description: Noto'g'ri ID
 *       401:
 *         description: Avval tizimga kiring
 *       403:
 *         description: Ruxsat yetarli emas
 *       404:
 *         description: Muallif topilmadi
 */
router.delete("/authors/:id", authenticate, authorize("admin", "librarian"), authorController.deleteAuthor);

module.exports = router;
