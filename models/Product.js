const { Model } = require("objection");

class Product extends Model {
  static get tableName() {
    return "products";
  }

  static get jsonSchema() {
    return {
      type: "object",
      required: ["name", "price", "categoryId"],
      properties: {
        id: { type: "integer" },
        name: { type: "string", minLength: 1 },
        description: { type: "string" },
        price: { type: "number", minimum: 0 },
        stock: { type: "integer", minimum: 0, default: 0 },
        categoryId: { type: "integer" },
        imageUrl: { type: "string" },
        images: { type: "array" },
        brand: { type: "string" },
        rating: { type: "number", minimum: 0, maximum: 5 },
        reviewCount: { type: "integer", minimum: 0, default: 0 },
        isActive: { type: "boolean", default: true },
        created_at: { type: "string" },
        updated_at: { type: "string" },
      },
    };
  }

  static get relationMappings() {
    const Category = require("./Category");
    const OrderItem = require("./OrderItem");
    const CartItem = require("./CartItem");

    return {
      category: {
        relation: Model.BelongsToOneRelation,
        modelClass: Category,
        join: {
          from: "products.categoryId",
          to: "categories.id",
        },
      },
      orderItems: {
        relation: Model.HasManyRelation,
        modelClass: OrderItem,
        join: {
          from: "products.id",
          to: "order_items.productId",
        },
      },
      cartItems: {
        relation: Model.HasManyRelation,
        modelClass: CartItem,
        join: {
          from: "products.id",
          to: "cart_items.productId",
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

module.exports = Product;
