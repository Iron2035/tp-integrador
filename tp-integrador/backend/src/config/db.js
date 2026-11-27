require('dotenv').config();
const { Sequelize } = require('sequelize');

// Sequelize es el ORM: traduce objetos JS <-> tablas MySQL
module.exports = new Sequelize(process.env.DB_NAME, process.env.DB_USER, process.env.DB_PASS, {
  host: process.env.DB_HOST || 'localhost',
  dialect: 'mysql',
  logging: false
});
