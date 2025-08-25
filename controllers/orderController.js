const Order = require("../models/Order");
const OrderItem = require("../models/OrderItem");
const CartItem = require("../models/CartItem");
const Product = require("../models/Product");
const { transaction } = require("objection");

const createOrder = async (req, res) => {
  try {
    const { shippingAddress, paymentMethod } = req.body;
    const userId = req.user.id;

    // Get cart items
    const cartItems = await CartItem.query()
      .where("userId", userId)
      .withGraphJoined("product");

    if (cartItems.length === 0) {
      return res.status(400).json({ error: "Cart is empty" });
    }

    // Calculate total
    let totalAmount = 0;
    for (const item of cartItems) {
      totalAmount += item.product.price * item.quantity;
    }

    // Create order with transaction
    const order = await transaction(Order.knex(), async (trx) => {
      // Create order
      const newOrder = await Order.query(trx).insert({
        userId,
        totalAmount,
        shippingAddress,
        paymentMethod,
        status: "pending",
      });

      // Create order items
      for (const item of cartItems) {
        await OrderItem.query(trx).insert({
          orderId: newOrder.id,
          productId: item.productId,
          quantity: item.quantity,
          price: item.product.price,
        });

        // Update product stock
        await Product.query(trx)
          .findById(item.productId)
          .patch({
            stock: item.product.stock - item.quantity,
          });
      }

      // Clear cart
      await CartItem.query(trx).where("userId", userId).delete();

      return newOrder;
    });

    // Fetch complete order with items
    const completeOrder = await Order.query()
      .findById(order.id)
      .withGraphJoined("[user, orderItems.product]");

    res.status(201).json({
      message: "Order created successfully",
      order: completeOrder,
    });
  } catch (error) {
    console.error("Create order error:", error);
    res.status(500).json({ error: "Server error" });
  }
};

const getOrders = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const userId = req.user.id;

    const offset = (parseInt(page) - 1) * parseInt(limit);

    const orders = await Order.query()
      .where("userId", userId)
      .withGraphJoined("orderItems.product")
      .orderBy("created_at", "desc")
      .limit(parseInt(limit))
      .offset(offset);

    const totalCount = await Order.query()
      .where("userId", userId)
      .count()
      .first();

    res.json({
      orders,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(parseInt(totalCount.count) / parseInt(limit)),
        totalItems: parseInt(totalCount.count),
        itemsPerPage: parseInt(limit),
      },
    });
  } catch (error) {
    console.error("Get orders error:", error);
    res.status(500).json({ error: "Server error" });
  }
};

const getOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const order = await Order.query()
      .findById(id)
      .where("userId", userId)
      .withGraphJoined("[orderItems.product, user]");

    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    res.json({ order });
  } catch (error) {
    console.error("Get order error:", error);
    res.status(500).json({ error: "Server error" });
  }
};

const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const order = await Order.query()
      .patchAndFetchById(id, { status })
      .withGraphJoined("orderItems.product");

    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    res.json({
      message: "Order status updated",
      order,
    });
  } catch (error) {
    console.error("Update order status error:", error);
    res.status(500).json({ error: "Server error" });
  }
};

const cancelOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const order = await Order.query()
      .findById(id)
      .where("userId", userId)
      .withGraphJoined("orderItems.product");

    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    if (order.status !== "pending") {
      return res.status(400).json({ error: "Cannot cancel processed order" });
    }

    // Update order status and restore product stock
    await transaction(Order.knex(), async (trx) => {
      await Order.query(trx).patchAndFetchById(id, { status: "cancelled" });

      // Restore product stock
      for (const item of order.orderItems) {
        await Product.query(trx)
          .findById(item.productId)
          .patch({
            stock: item.product.stock + item.quantity,
          });
      }
    });

    res.json({ message: "Order cancelled successfully" });
  } catch (error) {
    console.error("Cancel order error:", error);
    res.status(500).json({ error: "Server error" });
  }
};

module.exports = {
  createOrder,
  getOrders,
  getOrder,
  updateOrderStatus,
  cancelOrder,
};
