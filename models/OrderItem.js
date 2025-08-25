const { Model } = require("objection");

class OrderItem extends Model {
  static get tableName() {
    return "order_items";
  }

  static get jsonSchema() {
    return {
      type: "object",
      required: ["orderId", "productId", "quantity", "price"],
      properties: {
        id: { type: "integer" },
        orderId: { type: "integer" },
        productId: { type: "integer" },
        quantity: { type: "integer", minimum: 1 },
        price: { type: "number", minimum: 0 },
        created_at: { type: "string" },
        updated_at: { type: "string" },
      },
    };
  }

  static get relationMappings() {
    const Order = require("./Order");
    const Product = require("./Product");

    return {
      order: {
        relation: Model.BelongsToOneRelation,
        modelClass: Order,
        join: {
          from: "order_items.orderId",
          to: "orders.id",
        },
      },
      product: {
        relation: Model.BelongsToOneRelation,
        modelClass: Product,
        join: {
          from: "order_items.productId",
          to: "products.id",
        },
      },
    };
  }

  $beforeInsert() {
    this.created_at = new Date().toISOString();
    this.updated_at = new Date().toISOString();
  }

  $beforeUpdate() {
    this.updated_at = new Date().toISOString();
  }
}

module.exports = OrderItem;
