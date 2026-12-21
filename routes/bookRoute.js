const express = require("express");
const router = express.Router();
const bookController = require("../controller/bookController");
const validateId = require("../middleware/validateId");
const validate = require("../middleware/validate");
const { authenticate, authorize } = require("../middleware/auth");
const { buildBookSchema } = require("../validation/schemas");

router.param("id", validateId);

/**
 * @swagger
 * /api/books:
 *   post:
 *     tags: [Kitoblar]
 *     summary: Yangi kitob qo'shish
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
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       404:
 *         $ref: '#/components/responses/AuthorNotFound'
 */
router.post("/books", authenticate, authorize("admin", "librarian"), validate(buildBookSchema), bookController.createBook);

/**
 * @swagger
 * /api/books:
 *   get:
 *     tags: [Kitoblar]
 *     summary: Kitoblar ro'yxati
 *     responses:
 *       200:
 *         description: Kitoblar muallif ma'lumotlari bilan
 */
router.get("/books", bookController.getBooks);

/**
 * @swagger
 * /api/books/{id}:
 *   get:
 *     tags: [Kitoblar]
 *     summary: ID bo'yicha kitob
 *     parameters:
 *       - $ref: '#/components/parameters/Id'
 *     responses:
 *       200:
 *         description: Kitob ma'lumotlari
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       404:
 *         $ref: '#/components/responses/BookNotFound'
 */
router.get("/books/:id", bookController.getBookById);

/**
 * @swagger
 * /api/books/{id}:
 *   put:
 *     tags: [Kitoblar]
 *     summary: Kitob ma'lumotlarini yangilash
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/Id'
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
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       404:
 *         description: Kitob yoki muallif topilmadi
 */
router.put("/books/:id", authenticate, authorize("admin", "librarian"), validate(buildBookSchema), bookController.updateBook);

/**
 * @swagger
 * /api/books/{id}:
 *   delete:
 *     tags: [Kitoblar]
 *     summary: Kitobni o'chirish
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/Id'
 *     responses:
 *       200:
 *         description: Kitob o'chirildi
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       404:
 *         $ref: '#/components/responses/BookNotFound'
 */
router.delete("/books/:id", authenticate, authorize("admin", "librarian"), bookController.deleteBook);

module.exports = router;
