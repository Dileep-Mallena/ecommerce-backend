exports.up = function (knex) {
  return knex.schema.createTable("products", (table) => {
    table.increments("id").primary();
    table.string("name").notNullable();
    table.text("description");
    table.decimal("price", 10, 2).notNullable();
    table.integer("stock").defaultTo(0);
    table
      .integer("categoryId")
      .unsigned()
      .references("categories.id")
      .onDelete("CASCADE");
    table.string("imageUrl");
    table.json("images");
    table.string("brand");
    table.decimal("rating", 2, 1).defaultTo(0);
    table.integer("reviewCount").defaultTo(0);
    table.boolean("isActive").defaultTo(true);
    table.timestamps(true, true);
  });
};

exports.down = function (knex) {
  return knex.schema.dropTableIfExists("products");
};
