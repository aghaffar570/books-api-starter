const Book = require('./book')
const Review = require('./Review')

// Associations tell Sequelize how the two models relate to each other.
// This file is the right place to declare them — it ensures they're always
// set up before any route tries to use include or a foreign key.
//
// hasMany: Book gets helper methods like book.getReviews(), and enables
//          { include: Review } on Book queries.
//
// belongsTo: Review gets the bookId foreign key column in the database, and
//            gets helper methods like review.getBook().
//
// Both lines are needed even though they describe the same relationship —
// each one adds things the other doesn't.
Book.hasMany(Review)
Review.belongsTo(Book)

module.exports = { Book, Review }
