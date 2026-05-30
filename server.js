require('dotenv').config();
const express = require('express');
const session = require('express-session');
const cors = require('cors');
const path = require('path');

const sequelize = require('./config/database');
const User = require('./models/User');
const MenuItem = require('./models/MenuItem');
const Order = require('./models/Order');

const authRoutes = require('./routes/auth');
const menuRoutes = require('./routes/menu');
const orderRoutes = require('./routes/orders');

const app = express();
const PORT = process.env.PORT || 3000;

// ─── Middleware ──────────────────────────────────────────────────────────────
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

app.use(session({
  secret: process.env.SESSION_SECRET || 'campusbites_secret',
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false, maxAge: 24 * 60 * 60 * 1000 } // 1 day
}));

// Inject userRole into session on every request
app.use(async (req, res, next) => {
  if (req.session.userId && !req.session.userRole) {
    try {
      const user = await User.findByPk(req.session.userId, { attributes: ['role'] });
      if (user) req.session.userRole = user.role;
    } catch (e) { /* ignore */ }
  }
  next();
});

// ─── Routes ──────────────────────────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/menu', menuRoutes);
app.use('/api/orders', orderRoutes);

// Serve index.html for all other routes (SPA)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ─── Database & Server Start ─────────────────────────────────────────────────
async function startServer() {
  try {
    await sequelize.authenticate();
    console.log('✅ Database connected successfully');

    // Sync models (creates tables if they don't exist)
    await sequelize.sync({ alter: true });
    console.log('✅ Database tables synced');

    // Seed default admin if not exists
    const bcrypt = require('bcryptjs');
    const adminExists = await User.findOne({ where: { username: 'admin' } });
    if (!adminExists) {
      await User.create({
        username: 'admin',
        password: await bcrypt.hash('admin123', 10),
        name: 'Admin',
        email: 'admin@campusbites.com',
        roll: 'ADMIN',
        role: 'admin'
      });
      console.log('✅ Default admin created → username: admin / password: admin123');
    }

    // Seed demo student if not exists
    const studentExists = await User.findOne({ where: { username: 'student1' } });
    if (!studentExists) {
      await User.create({
        username: 'student1',
        password: await bcrypt.hash('pass123', 10),
        name: 'Demo Student',
        email: 'student1@college.edu',
        roll: 'CS21B001',
        role: 'student'
      });
      console.log('✅ Demo student created → username: student1 / password: pass123');
    }

    // Seed default menu items
    const menuCount = await MenuItem.count();
    if (menuCount === 0) {
      await MenuItem.bulkCreate([
        { name: 'Masala Dosa', price: 40, cat: 'Breakfast', emoji: '🫓', desc: 'Crispy dosa with spiced potato filling', available: true },
        { name: 'Poha', price: 25, cat: 'Breakfast', emoji: '🍚', desc: 'Light flattened rice with spices', available: true },
        { name: 'Veg Thali', price: 80, cat: 'Lunch', emoji: '🍱', desc: 'Complete meal with roti, rice, dal & sabzi', available: true },
        { name: 'Paneer Butter Masala', price: 70, cat: 'Lunch', emoji: '🧆', desc: 'Rich creamy paneer curry', available: true },
        { name: 'Chicken Biryani', price: 90, cat: 'Lunch', emoji: '🍛', desc: 'Fragrant basmati rice with tender chicken', available: true },
        { name: 'Samosa', price: 15, cat: 'Snacks', emoji: '🥟', desc: 'Crispy fried pastry with spiced potato filling', available: true },
        { name: 'Bread Pakoda', price: 20, cat: 'Snacks', emoji: '🍞', desc: 'Bread slices dipped in gram flour batter', available: true },
        { name: 'Chai', price: 10, cat: 'Beverages', emoji: '☕', desc: 'Hot masala tea', available: true },
        { name: 'Cold Coffee', price: 35, cat: 'Beverages', emoji: '🥤', desc: 'Chilled blended coffee with milk', available: true },
        { name: 'Nimbu Pani', price: 20, cat: 'Beverages', emoji: '🍋', desc: 'Fresh lime water with salt and sugar', available: true },
        { name: 'Dal Makhani', price: 60, cat: 'Dinner', emoji: '🫘', desc: 'Slow cooked black lentils in buttery gravy', available: true },
        { name: 'Roti (2 pcs)', price: 15, cat: 'Dinner', emoji: '🫓', desc: 'Fresh whole wheat flatbread', available: true },
      ]);
      console.log('✅ Default menu items seeded');
    }

    app.listen(PORT, () => {
      console.log(`\n🚀 CampusBites server running at http://localhost:${PORT}`);
      console.log(`📌 Open your browser and go to: http://localhost:${PORT}\n`);
    });

  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

startServer();
