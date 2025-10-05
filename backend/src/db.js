// backend/src/db.js
const knex = require('knex');
const config = require('../knexfile');
const env = process.env.NODE_ENV || 'development';


// Initialize Knex instance based on environment configuration
const db = knex(config[env]);


module.exports = db;