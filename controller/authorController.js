const { Author, Book } = require("../model");

const includeBooks = { include: [{ model: Book, as: "books" }] };

exports.createAuthor = async (req, res) => {
    const author = await Author.create(req.body);
    res.status(201).json(author);
};

exports.getAuthors = async (req, res) => {
    const authors = await Author.findAll({
        ...includeBooks,
        order: [["id", "ASC"]]
    });
    res.status(200).json(authors);
};

exports.getAuthorById = async (req, res) => {
    const author = await Author.findByPk(req.params.id, includeBooks);
    if (!author) return res.status(404).json({ error: "Muallif topilmadi" });
    res.status(200).json(author);
};

exports.updateAuthor = async (req, res) => {
    const author = await Author.findByPk(req.params.id);
    if (!author) return res.status(404).json({ error: "Muallif topilmadi" });

    await author.update(req.body);
    res.status(200).json(author);
};

exports.deleteAuthor = async (req, res) => {
    const author = await Author.findByPk(req.params.id);
    if (!author) return res.status(404).json({ error: "Muallif topilmadi" });

    await author.destroy();
    res.status(200).json({ message: "Muallif o'chirildi" });
};
