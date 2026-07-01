const express = require("express");
const morgan = require("morgan");
const cors = require("cors");
const db = require("./db");

// Import from models/index.js, not models/book directly.
// models/index.js is where the association is declared — requiring it here
// ensures Book.hasMany(Review) and Review.belongsTo(Book) run before
// any route or db.sync() executes.
const { Book, Review } = require("./models");

const app = express();
const PORT = 8080;

// middleware ---------------------------------------
app.use(express.json());
app.use(morgan("dev"));
app.use(cors());

// routes --------------------------------------------

app.get("/", (request, response) => {
  response.send("Books API is running");
});

// GET all books
app.get("/api/books", async (request, response, next) => {
  try {
    const books = await Book.findAll();
    response.json(books);
  } catch (error) {
    next(error);
  }
});

// GET one book by id — includes its reviews in the same response.
// Sequelize runs a JOIN behind the scenes and attaches a Reviews array to the book.
app.get("/api/books/:id", async (request, response, next) => {
  try {
    const id = Number(request.params.id);
    const book = await Book.findByPk(id, {
      include: Review, // eager load — adds a Reviews array to the book object
    });

    if (!book) {
      return response.sendStatus(404);
    }

    response.json(book);
  } catch (error) {
    next(error);
  }
});

// POST a new book
app.post("/api/books", async (request, response, next) => {
  try {
    const book = await Book.create(request.body);
    response.status(201).json(book);
  } catch (error) {
    next(error);
  }
});

// PATCH an existing book
app.patch("/api/books/:id", async (request, response, next) => {
  try {
    const id = Number(request.params.id);
    const book = await Book.findByPk(id);

    if (!book) {
      return response.sendStatus(404);
    }

    await book.update(request.body);
    response.json(book);
  } catch (error) {
    next(error);
  }
});

// DELETE a book
app.delete("/api/books/:id", async (request, response, next) => {
  try {
    const id = Number(request.params.id);
    const book = await Book.findByPk(id);

    if (!book) {
      return response.sendStatus(404);
    }

    await book.destroy();
    response.sendStatus(204);
  } catch (error) {
    next(error);
  }
});

// POST a new review for a specific book.
// bookId comes from the URL, not the request body — the client should not
// decide which book a review belongs to; the URL already tells us.
app.post("/api/books/:bookId/reviews", async (request, response, next) => {
  try {
    const bookId = Number(request.params.bookId);

    // Confirm the book exists before creating a review for it.
    const book = await Book.findByPk(bookId);
    if (!book) {
      return response.sendStatus(404);
    }

    const review = await Review.create({
      ...request.body, // will only use the fields that conform to the schema/model
      bookId, // attach the foreign key so Sequelize links it to the right book
    });

    response.status(201).json(review);
  } catch (error) {
    next(error);
  }
});

// error-handling middleware -------------------------
// 4 parameters (error first) is how Express recognizes this as an error handler.
app.use((error, request, response, next) => {
  console.error(error);
  response.sendStatus(500);
});

// app server ------------------------------------------
async function startApp() {
  // db.sync() creates any missing tables based on all registered models.
  // Because we imported models/index.js above, both Books and Reviews are
  // registered — and the bookId foreign key exists because the association
  // was declared before sync runs.
  await db.sync();
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}

startApp();
