exports.up = function (knex) {
  return knex.schema.createTable("order_items", (table) => {
    table.increments("id").primary();
    table
      .integer("orderId")
      .unsigned()
      .references("orders.id")
      .onDelete("CASCADE");
    table
      .integer("productId")
      .unsigned()
      .references("products.id")
      .onDelete("CASCADE");
    table.integer("quantity").notNullable();
    table.decimal("price", 10, 2).notNullable();
    table.timestamps(true, true);
  });
};

exports.down = function (knex) {
  return knex.schema.dropTableIfExists("order_items");
};
