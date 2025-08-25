const CartItem = require("../models/CartItem");
const Product = require("../models/Product");

const getCart = async (req, res) => {
  try {
    const cartItems = await CartItem.query()
      .where("userId", req.user.id)
      .withGraphJoined("product");

    const total = cartItems.reduce((sum, item) => {
      return sum + item.product.price * item.quantity;
    }, 0);

    res.json({
      items: cartItems,
      total: total.toFixed(2),
      count: cartItems.length,
    });
  } catch (error) {
    console.error("Get cart error:", error);
    res.status(500).json({ error: "Server error" });
  }
};

const addToCart = async (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body;
    const userId = req.user.id;

    // Check if product exists
    const product = await Product.query().findById(productId);
    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }

    // Check if item already exists in cart
    const existingItem = await CartItem.query()
      .where("userId", userId)
      .where("productId", productId)
      .first();

    let cartItem;

    if (existingItem) {
      // Update quantity
      cartItem = await CartItem.query()
        .patchAndFetchById(existingItem.id, {
          quantity: existingItem.quantity + parseInt(quantity),
        })
        .withGraphJoined("product");
    } else {
      // Create new cart item
      cartItem = await CartItem.query().insert({
        userId,
        productId: parseInt(productId),
        quantity: parseInt(quantity),
      });

      cartItem = await CartItem.query()
        .findById(cartItem.id)
        .withGraphJoined("product");
    }

    res.status(201).json({
      message: "Item added to cart",
      item: cartItem,
    });
  } catch (error) {
    console.error("Add to cart error:", error);
    res.status(500).json({ error: "Server error" });
  }
};

const updateCartItem = async (req, res) => {
  try {
    const { id } = req.params;
    const { quantity } = req.body;

    const cartItem = await CartItem.query()
      .where("id", id)
      .where("userId", req.user.id)
      .first();

    if (!cartItem) {
      return res.status(404).json({ error: "Cart item not found" });
    }

    if (quantity <= 0) {
      await CartItem.query().deleteById(id);
      return res.json({ message: "Item removed from cart" });
    }

    const updatedItem = await CartItem.query()
      .patchAndFetchById(id, { quantity: parseInt(quantity) })
      .withGraphJoined("product");

    res.json({
      message: "Cart item updated",
      item: updatedItem,
    });
  } catch (error) {
    console.error("Update cart item error:", error);
    res.status(500).json({ error: "Server error" });
  }
};

const removeFromCart = async (req, res) => {
  try {
    const { id } = req.params;

    const deleted = await CartItem.query()
      .where("id", id)
      .where("userId", req.user.id)
      .delete();

    if (deleted === 0) {
      return res.status(404).json({ error: "Cart item not found" });
    }

    res.json({ message: "Item removed from cart" });
  } catch (error) {
    console.error("Remove from cart error:", error);
    res.status(500).json({ error: "Server error" });
  }
};

const clearCart = async (req, res) => {
  try {
    await CartItem.query().where("userId", req.user.id).delete();

    res.json({ message: "Cart cleared" });
  } catch (error) {
    console.error("Clear cart error:", error);
    res.status(500).json({ error: "Server error" });
  }
};

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart,
};
