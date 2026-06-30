const { DataTypes } = require('sequelize')
const db = require('../db')

// A model is a JavaScript class that maps to a database table.
// db.define() takes the model name and an object describing each column.
// Sequelize adds id (auto-incrementing primary key), createdAt, and updatedAt automatically.
const Book = db.define('book', {
  title: {
    type: DataTypes.STRING,
    allowNull: false, // the database will reject a row with no title
  },
  author: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  genre: {
    type: DataTypes.STRING, // optional — no allowNull constraint
  },
  publishedYear: {
    type: DataTypes.INTEGER,
  },
  available: {
    type: DataTypes.BOOLEAN,
    defaultValue: true, // new rows get available = true unless told otherwise
  },
})

module.exports = Book
