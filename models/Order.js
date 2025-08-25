const { Model } = require("objection");

class Order extends Model {
  static get tableName() {
    return "orders";
  }

  static get jsonSchema() {
    return {
      type: "object",
      required: ["userId", "totalAmount", "status"],
      properties: {
        id: { type: "integer" },
        userId: { type: "integer" },
        totalAmount: { type: "number", minimum: 0 },
        status: {
          type: "string",
          enum: ["pending", "confirmed", "shipped", "delivered", "cancelled"],
          default: "pending",
        },
        shippingAddress: { type: "object" },
        paymentMethod: { type: "string" },
        paymentStatus: {
          type: "string",
          enum: ["pending", "paid", "failed", "refunded"],
          default: "pending",
        },
        orderDate: { type: "string" },
        created_at: { type: "string" },
        updated_at: { type: "string" },
      },
    };
  }

  static get relationMappings() {
    const User = require("./User");
    const OrderItem = require("./OrderItem");

    return {
      user: {
        relation: Model.BelongsToOneRelation,
        modelClass: User,
        join: {
          from: "orders.userId",
          to: "users.id",
        },
      },
      orderItems: {
        relation: Model.HasManyRelation,
        modelClass: OrderItem,
        join: {
          from: "orders.id",
          to: "order_items.orderId",
        },
      },
    };
  }

  $beforeInsert() {
    this.orderDate = new Date().toISOString();
    this.created_at = new Date().toISOString();
    this.updated_at = new Date().toISOString();
  }

  $beforeUpdate() {
    this.updated_at = new Date().toISOString();
  }
}

module.exports = Order;
