const express = require("express");
const router = express.Router();
const authorController = require("../controller/authorController");
const validateId = require("../middleware/validateId");
const validate = require("../middleware/validate");
const { authenticate, authorize } = require("../middleware/auth");
const { buildAuthorSchema } = require("../validation/schemas");

router.param("id", validateId);

/**
 * @swagger
 * /api/authors:
 *   post:
 *     tags: [Mualliflar]
 *     summary: Yangi muallif qo'shish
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
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 */
router.post("/authors", authenticate, authorize("admin", "librarian"), validate(buildAuthorSchema), authorController.createAuthor);

/**
 * @swagger
 * /api/authors:
 *   get:
 *     tags: [Mualliflar]
 *     summary: Mualliflar ro'yxati
 *     responses:
 *       200:
 *         description: Mualliflar va ularning kitoblari
 */
router.get("/authors", authorController.getAuthors);

/**
 * @swagger
 * /api/authors/{id}:
 *   get:
 *     tags: [Mualliflar]
 *     summary: ID bo'yicha muallif
 *     parameters:
 *       - $ref: '#/components/parameters/Id'
 *     responses:
 *       200:
 *         description: Muallif ma'lumotlari
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       404:
 *         $ref: '#/components/responses/AuthorNotFound'
 */
router.get("/authors/:id", authorController.getAuthorById);

/**
 * @swagger
 * /api/authors/{id}:
 *   put:
 *     tags: [Mualliflar]
 *     summary: Muallif ma'lumotlarini yangilash
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/Id'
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
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       404:
 *         $ref: '#/components/responses/AuthorNotFound'
 */
router.put("/authors/:id", authenticate, authorize("admin", "librarian"), validate(buildAuthorSchema), authorController.updateAuthor);

/**
 * @swagger
 * /api/authors/{id}:
 *   delete:
 *     tags: [Mualliflar]
 *     summary: Muallifni kitoblari bilan o'chirish
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/Id'
 *     responses:
 *       200:
 *         description: Muallif o'chirildi
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       404:
 *         $ref: '#/components/responses/AuthorNotFound'
 */
router.delete("/authors/:id", authenticate, authorize("admin", "librarian"), authorController.deleteAuthor);

module.exports = router;
