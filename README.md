# 🍽️ CampusBites — College Canteen Ordering System

## 📁 Project Structure

```
canteen_project/
├── config/
│   └── database.js       ← Sequelize + MySQL connection
├── models/
│   ├── User.js           ← Student/Admin user model
│   ├── MenuItem.js       ← Food menu model
│   └── Order.js          ← Order model
├── routes/
│   ├── auth.js           ← Register, Login, Logout
│   ├── menu.js           ← Get/Add/Delete/Toggle menu items
│   └── orders.js         ← Place order, View orders, Admin
├── public/
│   └── index.html        ← Frontend (HTML + CSS + JS)
├── server.js             ← Main Express server
├── package.json          ← Dependencies
├── .env                  ← Environment variables (DB config)
└── README.md             ← This file
```

---

## 🛠️ Tech Stack

| Layer      | Technology             |
|------------|------------------------|
| Frontend   | HTML + CSS + JavaScript|
| Backend    | Node.js + Express.js   |
| Database   | MySQL                  |
| ORM        | Sequelize              |

---

## ✅ Step-by-Step Setup in VS Code

### Step 1: Install Node.js
- Download from https://nodejs.org (LTS version)
- After install, verify: open terminal → type `node -v`

### Step 2: Install MySQL
- Download MySQL Community Server from https://dev.mysql.com/downloads/
- Install it and remember your **root password**
- Open MySQL Workbench or terminal and create the database:

```sql
CREATE DATABASE campusbites;
```

### Step 3: Open project in VS Code
- Open VS Code → File → Open Folder → select `canteen_project`

### Step 4: Configure .env file
Open `.env` and update:

```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=YOUR_MYSQL_PASSWORD_HERE   ← change this!
DB_NAME=campusbites
DB_PORT=3306
SESSION_SECRET=campusbites_secret_key_2024
PORT=3000
```

### Step 5: Install dependencies
Open Terminal in VS Code (Ctrl + `) and run:

```bash
npm install
```

### Step 6: Start the server

```bash
npm start
```

Or for auto-restart on file changes (development):

```bash
npm run dev
```

### Step 7: Open in browser
Go to: **http://localhost:3000**

---

## 🔐 Default Login Credentials

| Role    | Username   | Password  |
|---------|------------|-----------|
| Student | student1   | pass123   |
| Admin   | admin      | admin123  |

*(These are created automatically when server starts)*

---

## 🌟 Features

### Student
- Register & Login
- Browse menu by category
- Add items to cart
- Place order with special instructions
- Track order status with progress bar

### Admin
- View all incoming orders
- Update order status (Placed → Preparing → Ready → Delivered)
- Add/Remove menu items
- Toggle item availability
- View today's revenue & stats

---

## ❓ Common Issues

**MySQL connection error:**
- Make sure MySQL is running
- Check your password in `.env`
- Make sure the `campusbites` database exists

**Port already in use:**
- Change `PORT=3000` to `PORT=3001` in `.env`

**npm not found:**
- Reinstall Node.js from nodejs.org
