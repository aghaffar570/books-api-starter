const { DataTypes } = require('sequelize')
const db = require('../db')

// Review belongs to a Book — the bookId foreign key column is NOT defined here.
// It gets added automatically when the association is declared in models/index.js.
// Sequelize adds id, createdAt, and updatedAt on top of these fields automatically.
const Review = db.define('review', {
  reviewer: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  rating: {
    type: DataTypes.INTEGER,
    allowNull: false, // a review without a rating isn't useful
  },
  comment: {
    type: DataTypes.TEXT, // TEXT allows longer content than STRING (VARCHAR)
  },
})

module.exports = Review
