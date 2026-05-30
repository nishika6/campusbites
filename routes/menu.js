const express = require('express');
const router = express.Router();
const MenuItem = require('../models/MenuItem');

// Middleware: only admin can modify
function adminOnly(req, res, next) {
  if (!req.session.userId) return res.status(401).json({ error: 'Not logged in' });
  // Role is stored in session after login for quick check
  if (req.session.userRole !== 'admin') return res.status(403).json({ error: 'Admin only' });
  next();
}

// GET /api/menu  — all menu items
router.get('/', async (req, res) => {
  try {
    const items = await MenuItem.findAll({ order: [['cat', 'ASC'], ['name', 'ASC']] });
    res.json({ items });
  } catch (err) {
    res.status(500).json({ error: 'Could not fetch menu' });
  }
});

// POST /api/menu  — add item (admin)
router.post('/', adminOnly, async (req, res) => {
  try {
    const { name, price, cat, emoji, desc } = req.body;
    if (!name || !price || !cat) return res.status(400).json({ error: 'Name, price, and category required' });
    const item = await MenuItem.create({ name, price, cat, emoji: emoji || '🍽️', desc: desc || 'Fresh canteen item', available: true });
    res.json({ success: true, item });
  } catch (err) {
    res.status(500).json({ error: 'Could not add menu item' });
  }
});

// PATCH /api/menu/:id/toggle  — toggle availability (admin)
router.patch('/:id/toggle', adminOnly, async (req, res) => {
  try {
    const item = await MenuItem.findByPk(req.params.id);
    if (!item) return res.status(404).json({ error: 'Item not found' });
    item.available = !item.available;
    await item.save();
    res.json({ success: true, item });
  } catch (err) {
    res.status(500).json({ error: 'Could not toggle item' });
  }
});

// DELETE /api/menu/:id  — delete item (admin)
router.delete('/:id', adminOnly, async (req, res) => {
  try {
    const item = await MenuItem.findByPk(req.params.id);
    if (!item) return res.status(404).json({ error: 'Item not found' });
    await item.destroy();
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Could not delete item' });
  }
});

module.exports = router;
