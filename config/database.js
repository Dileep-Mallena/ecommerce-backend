const { Model } = require("objection");
const Knex = require("knex");
const knexConfig = require("../knexfile");

const environment = process.env.NODE_ENV || "development";
const config = knexConfig[environment];

const knex = Knex(config);
Model.knex(knex);

module.exports = knex;
