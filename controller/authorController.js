const { Author, Book } = require("../model");
const { validateAuthor } = require("../validation/authorValidation");

exports.createAuthor = async (req, res) => {
    const { error, value } = validateAuthor(req.body);
    if (error) return res.status(400).json({ error: error.details[0].message });

    const author = await Author.create(value);
    res.status(201).json(author);
};

exports.getAuthors = async (req, res) => {
    const authors = await Author.findAll({
        include: [{ model: Book, as: "books" }],
        order: [["id", "ASC"]]
    });
    res.status(200).json(authors);
};

exports.getAuthorById = async (req, res) => {
    const author = await Author.findByPk(req.params.id, {
        include: [{ model: Book, as: "books" }]
    });
    if (!author) return res.status(404).json({ error: "Muallif topilmadi" });
    res.status(200).json(author);
};

exports.updateAuthor = async (req, res) => {
    const { error, value } = validateAuthor(req.body);
    if (error) return res.status(400).json({ error: error.details[0].message });

    const author = await Author.findByPk(req.params.id);
    if (!author) return res.status(404).json({ error: "Muallif topilmadi" });

    await author.update(value);
    res.status(200).json(author);
};

exports.deleteAuthor = async (req, res) => {
    const author = await Author.findByPk(req.params.id);
    if (!author) return res.status(404).json({ error: "Muallif topilmadi" });

    await author.destroy();
    res.status(200).json({ message: "Muallif o'chirildi" });
};
