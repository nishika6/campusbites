const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const MenuItem = sequelize.define('MenuItem', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  name: {
    type: DataTypes.STRING(100),
    allowNull: false,
  },
  price: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  cat: {
    type: DataTypes.ENUM('Breakfast', 'Lunch', 'Snacks', 'Beverages', 'Dinner'),
    allowNull: false,
  },
  emoji: {
    type: DataTypes.STRING(10),
    defaultValue: '🍽️',
  },
  desc: {
    type: DataTypes.STRING(255),
    defaultValue: 'Fresh canteen item',
  },
  available: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
  },
}, {
  tableName: 'menu_items',
  timestamps: true,
});

module.exports = MenuItem;
