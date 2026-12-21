const { Book, Author } = require("../model");

const includeAuthor = { include: [{ model: Author, as: "author" }] };

exports.createBook = async (req, res) => {
    const author = await Author.findByPk(req.body.authorId);
    if (!author) return res.status(404).json({ error: "Muallif topilmadi" });

    const book = await Book.create(req.body);
    res.status(201).json(book);
};

exports.getBooks = async (req, res) => {
    const books = await Book.findAll({
        ...includeAuthor,
        order: [["id", "ASC"]]
    });
    res.status(200).json(books);
};

exports.getBookById = async (req, res) => {
    const book = await Book.findByPk(req.params.id, includeAuthor);
    if (!book) return res.status(404).json({ error: "Kitob topilmadi" });
    res.status(200).json(book);
};

exports.updateBook = async (req, res) => {
    const book = await Book.findByPk(req.params.id);
    if (!book) return res.status(404).json({ error: "Kitob topilmadi" });

    const author = await Author.findByPk(req.body.authorId);
    if (!author) return res.status(404).json({ error: "Muallif topilmadi" });

    await book.update(req.body);
    res.status(200).json(book);
};

exports.deleteBook = async (req, res) => {
    const book = await Book.findByPk(req.params.id);
    if (!book) return res.status(404).json({ error: "Kitob topilmadi" });

    await book.destroy();
    res.status(200).json({ message: "Kitob o'chirildi" });
};
