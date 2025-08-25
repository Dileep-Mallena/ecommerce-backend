exports.up = function (knex) {
  return knex.schema.createTable("cart_items", (table) => {
    table.increments("id").primary();
    table
      .integer("userId")
      .unsigned()
      .references("users.id")
      .onDelete("CASCADE");
    table
      .integer("productId")
      .unsigned()
      .references("products.id")
      .onDelete("CASCADE");
    table.integer("quantity").notNullable();
    table.timestamps(true, true);
    table.unique(["userId", "productId"]);
  });
};

exports.down = function (knex) {
  return knex.schema.dropTableIfExists("cart_items");
};
