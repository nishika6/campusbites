const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const User = require('../models/User');

function requireLogin(req, res, next) {
  if (!req.session.userId) return res.status(401).json({ error: 'Not logged in' });
  next();
}
function adminOnly(req, res, next) {
  if (!req.session.userId) return res.status(401).json({ error: 'Not logged in' });
  if (req.session.userRole !== 'admin') return res.status(403).json({ error: 'Admin only' });
  next();
}

// POST /api/orders  — place order
router.post('/', requireLogin, async (req, res) => {
  try {
    const { items, note } = req.body;
    if (!items || !items.length) return res.status(400).json({ error: 'Cart is empty' });

    const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
    const tax = Math.round(subtotal * 0.05);
    const total = subtotal + tax;
    const token = 'CB' + String(Math.floor(Math.random() * 900) + 100);

    const order = await Order.create({
      token, userId: req.session.userId,
      items, subtotal, tax, total,
      note: note || '', status: 'placed'
    });

    res.json({ success: true, order });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Could not place order' });
  }
});

// GET /api/orders/my  — student's own orders
router.get('/my', requireLogin, async (req, res) => {
  try {
    const orders = await Order.findAll({
      where: { userId: req.session.userId },
      order: [['createdAt', 'DESC']]
    });
    res.json({ orders });
  } catch (err) {
    res.status(500).json({ error: 'Could not fetch orders' });
  }
});

// GET /api/orders/all  — admin: all orders
router.get('/all', adminOnly, async (req, res) => {
  try {
    const orders = await Order.findAll({
      include: [{ model: User, as: 'student', attributes: ['name', 'username', 'roll'] }],
      order: [['createdAt', 'DESC']]
    });
    res.json({ orders });
  } catch (err) {
    res.status(500).json({ error: 'Could not fetch all orders' });
  }
});

// PATCH /api/orders/:id/status  — admin update status
router.patch('/:id/status', adminOnly, async (req, res) => {
  try {
    const order = await Order.findByPk(req.params.id);
    if (!order) return res.status(404).json({ error: 'Order not found' });
    order.status = req.body.status;
    await order.save();
    res.json({ success: true, order });
  } catch (err) {
    res.status(500).json({ error: 'Could not update status' });
  }
});

// GET /api/orders/stats  — admin stats
router.get('/stats', adminOnly, async (req, res) => {
  try {
    const { Op } = require('sequelize');
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const allOrders = await Order.findAll();
    const todayOrders = await Order.findAll({ where: { createdAt: { [Op.gte]: today } } });
    const revenue = todayOrders.reduce((s, o) => s + o.total, 0);
    const pending = allOrders.filter(o => o.status === 'placed' || o.status === 'preparing').length;

    res.json({ totalOrders: allOrders.length, activeOrders: pending, todayRevenue: revenue });
  } catch (err) {
    res.status(500).json({ error: 'Could not fetch stats' });
  }
});

module.exports = router;
