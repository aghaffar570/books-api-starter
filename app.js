const express = require("express");
const morgan = require("morgan");
const cors = require("cors");

// Import the Sequelize connection and the Book model.
// Importing the model here registers it with the connection so db.sync()
// knows about it when startApp() runs below.
const db = require("./db");
const Book = require("./models/book");

const app = express();
const PORT = 8080;

// middleware ---------------------------------------
app.use(express.json()); // lets the server read JSON sent in a request body (req.body)
app.use(morgan("dev"));  // logs method + url for every request
app.use(cors());         // allows a frontend on a different port to call this API

// routes --------------------------------------------

app.get("/", (request, response) => {
  response.send("Books API is running");
});

// GET all books
// findAll() returns every row in the Books table as an array of model instances.
app.get("/api/books", async (request, response, next) => {
  try {
    const books = await Book.findAll();
    response.json(books);
  } catch (error) {
    next(error);
  }
});

// GET one book by id
// findByPk() looks up a single row by its primary key.
// It returns null (not undefined) when nothing matches — always check before responding.
app.get("/api/books/:id", async (request, response, next) => {
  try {
    const id = Number(request.params.id); // params are always strings — convert before comparing
    const book = await Book.findByPk(id);

    if (!book) {
      return response.sendStatus(404);
    }

    response.json(book);
  } catch (error) {
    next(error);
  }
});

// POST a new book
// Book.create() inserts a new row and returns the created instance with its new id.
// The database assigns the id automatically — there's no more nextId counter.
app.post("/api/books", async (request, response, next) => {
  try {
    const book = await Book.create(request.body);
    response.status(201).json(book);
  } catch (error) {
    next(error);
  }
});

// PATCH an existing book
// Find the row first, then call .update() on the instance.
// .update() merges only the fields that were sent — same partial-update behavior
// as Object.assign(), but written to the database.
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
// Find the row first, then call .destroy() on the instance to remove it.
app.delete("/api/books/:id", async (request, response, next) => {
  try {
    const id = Number(request.params.id);
    const book = await Book.findByPk(id);

    if (!book) {
      return response.sendStatus(404);
    }

    await book.destroy();
    response.sendStatus(204); // 204 No Content — no body on a successful delete
  } catch (error) {
    next(error);
  }
});

// error-handling middleware -------------------------
// Express recognizes this as an error handler because it has 4 parameters (error first).
// Any route that calls next(error) ends up here.
app.use((error, request, response, next) => {
  console.error(error);
  response.sendStatus(500);
});

// app server ------------------------------------------
async function startApp() {
  // db.sync() compares the Book model to the actual database and creates the
  // Books table if it doesn't exist yet. We await it before calling app.listen()
  // so no request can arrive before the table is ready.
  await db.sync();
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}

startApp();
