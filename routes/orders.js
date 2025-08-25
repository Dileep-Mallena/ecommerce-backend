const express = require("express");
const {
  createOrder,
  getOrders,
  getOrder,
  updateOrderStatus,
  cancelOrder,
} = require("../controllers/orderController");
const { authenticateToken, isAdmin } = require("../middleware/auth");

const router = express.Router();

router.post("/", authenticateToken, createOrder);
router.get("/", authenticateToken, getOrders);
router.get("/:id", authenticateToken, getOrder);
router.put("/:id/status", authenticateToken, isAdmin, updateOrderStatus);
router.put("/:id/cancel", authenticateToken, cancelOrder);

module.exports = router;
