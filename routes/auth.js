const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const { Op } = require('sequelize');
const User = require('../models/User');

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { username, password, name, email, roll } = req.body;
    if (!username || !password || !name || !email)
      return res.status(400).json({ error: 'Please fill all required fields' });
    if (password.length < 6)
      return res.status(400).json({ error: 'Password must be at least 6 characters' });

    if (await User.findOne({ where: { username } }))
      return res.status(400).json({ error: 'Username already taken' });
    if (await User.findOne({ where: { email } }))
      return res.status(400).json({ error: 'Email already registered' });

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({ username, password: hashedPassword, name, email, roll: roll || '', role: 'student' });

    req.session.userId = user.id;
    res.json({ success: true, user: { id: user.id, username: user.username, name: user.name, role: user.role, roll: user.roll } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error during registration' });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password)
      return res.status(400).json({ error: 'Please fill all fields' });

    const foundUser = await User.findOne({ where: { [Op.or]: [{ username }, { email: username }] } });
    if (!foundUser) return res.status(400).json({ error: 'Invalid credentials' });

    const match = await bcrypt.compare(password, foundUser.password);
    if (!match) return res.status(400).json({ error: 'Invalid credentials' });

    req.session.userId = foundUser.id;
    res.json({ success: true, user: { id: foundUser.id, username: foundUser.username, name: foundUser.name, role: foundUser.role, roll: foundUser.roll, email: foundUser.email } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error during login' });
  }
});

// POST /api/auth/logout
router.post('/logout', (req, res) => { req.session.destroy(); res.json({ success: true }); });

// GET /api/auth/me
router.get('/me', async (req, res) => {
  if (!req.session.userId) return res.status(401).json({ error: 'Not logged in' });
  try {
    const user = await User.findByPk(req.session.userId, { attributes: ['id', 'username', 'name', 'email', 'roll', 'role'] });
    if (!user) return res.status(401).json({ error: 'User not found' });
    res.json({ user });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
