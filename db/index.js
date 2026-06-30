const { Sequelize } = require('sequelize')

// This is the single connection to your PostgreSQL database.
// Every other file that needs the database imports from here — never create
// a second connection elsewhere.
const db = new Sequelize('postgres://postgres:root@localhost:5432/books_api', {
  logging: false, // set to console.log if you want to see the SQL Sequelize generates
})

module.exports = db
