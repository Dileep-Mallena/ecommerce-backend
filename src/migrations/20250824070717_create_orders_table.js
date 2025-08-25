exports.up = function (knex) {
  return knex.schema.createTable("orders", (table) => {
    table.increments("id").primary();
    table
      .integer("userId")
      .unsigned()
      .references("users.id")
      .onDelete("CASCADE");
    table.decimal("totalAmount", 10, 2).notNullable();
    table
      .enum("status", [
        "pending",
        "confirmed",
        "shipped",
        "delivered",
        "cancelled",
      ])
      .defaultTo("pending");
    table.json("shippingAddress");
    table.string("paymentMethod");
    table
      .enum("paymentStatus", ["pending", "paid", "failed", "refunded"])
      .defaultTo("pending");
    table.timestamp("orderDate").defaultTo(knex.fn.now());
    table.timestamps(true, true);
  });
};

exports.down = function (knex) {
  return knex.schema.dropTableIfExists("orders");
};
