const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const User = require('./User');

const Order = sequelize.define('Order', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  token: {
    type: DataTypes.STRING(20),
    allowNull: false,
    unique: true,
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: User,
      key: 'id',
    },
  },
  items: {
    type: DataTypes.JSON,
    allowNull: false,
    comment: 'Array of {id, name, price, emoji, qty}',
  },
  subtotal: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  tax: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  total: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  note: {
    type: DataTypes.TEXT,
    defaultValue: '',
  },
  status: {
    type: DataTypes.ENUM('placed', 'preparing', 'ready', 'delivered'),
    defaultValue: 'placed',
  },
}, {
  tableName: 'orders',
  timestamps: true,
});

// Association
Order.belongsTo(User, { foreignKey: 'userId', as: 'student' });
User.hasMany(Order, { foreignKey: 'userId' });

module.exports = Order;
