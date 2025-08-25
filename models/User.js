const { Model } = require("objection");
const bcrypt = require("bcryptjs");

class User extends Model {
  static get tableName() {
    return "users";
  }

  static get jsonSchema() {
    return {
      type: "object",
      required: ["email", "password", "firstName", "lastName"],
      properties: {
        id: { type: "integer" },
        email: { type: "string", format: "email" },
        password: { type: "string", minLength: 6 },
        firstName: { type: "string", minLength: 1 },
        lastName: { type: "string", minLength: 1 },
        role: { type: "string", enum: ["user", "admin"], default: "user" },
        phone: { type: "string" },
        created_at: { type: "string" },
        updated_at: { type: "string" },
      },
    };
  }

  static get relationMappings() {
    const Order = require("./Order");
    const CartItem = require("./CartItem");

    return {
      orders: {
        relation: Model.HasManyRelation,
        modelClass: Order,
        join: {
          from: "users.id",
          to: "orders.userId",
        },
      },
      cartItems: {
        relation: Model.HasManyRelation,
        modelClass: CartItem,
        join: {
          from: "users.id",
          to: "cart_items.userId",
        },
      },
    };
  }

  async $beforeInsert() {
    this.password = await bcrypt.hash(this.password, 10);
    this.created_at = new Date().toISOString();
    this.updated_at = new Date().toISOString();
  }

  async $beforeUpdate() {
    this.updated_at = new Date().toISOString();
  }

  async verifyPassword(password) {
    return bcrypt.compare(password, this.password);
  }
}

module.exports = User;
