const { Book, Author } = require("../model");
const { validateBook } = require("../validation/bookValidation");

exports.createBook = async (req, res) => {
    const { error, value } = validateBook(req.body);
    if (error) return res.status(400).json({ error: error.details[0].message });

    const author = await Author.findByPk(value.authorId);
    if (!author) return res.status(404).json({ error: "Muallif topilmadi" });

    const book = await Book.create(value);
    res.status(201).json(book);
};

exports.getBooks = async (req, res) => {
    const books = await Book.findAll({
        include: [{ model: Author, as: "author" }],
        order: [["id", "ASC"]]
    });
    res.status(200).json(books);
};

exports.getBookById = async (req, res) => {
    const book = await Book.findByPk(req.params.id, {
        include: [{ model: Author, as: "author" }]
    });
    if (!book) return res.status(404).json({ error: "Kitob topilmadi" });
    res.status(200).json(book);
};

exports.updateBook = async (req, res) => {
    const { error, value } = validateBook(req.body);
    if (error) return res.status(400).json({ error: error.details[0].message });

    const book = await Book.findByPk(req.params.id);
    if (!book) return res.status(404).json({ error: "Kitob topilmadi" });

    const author = await Author.findByPk(value.authorId);
    if (!author) return res.status(404).json({ error: "Muallif topilmadi" });

    await book.update(value);
    res.status(200).json(book);
};

exports.deleteBook = async (req, res) => {
    const book = await Book.findByPk(req.params.id);
    if (!book) return res.status(404).json({ error: "Kitob topilmadi" });

    await book.destroy();
    res.status(200).json({ message: "Kitob o'chirildi" });
};
