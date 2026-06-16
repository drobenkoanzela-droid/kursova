const dotenv = require('dotenv');
dotenv.config();

const express = require('express');
const cors = require('cors');
const path = require('path');
const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorHandler');

connectDB();

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Статична папка для зображень
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Маршрути
app.use('/api/auth', require('./routes/auth'));
app.use('/api/products', require('./routes/products'));
app.use('/api/categories', require('./routes/categories'));
app.use('/api/reviews', require('./routes/reviews'));

// Перевірка що сервер живий
app.get('/', (req, res) => {
  res.json({ message: 'BuildStore API працює 🚀' });
});

// 404 для невідомих маршрутів
app.use((req, res, next) => {
  res.status(404);
  next(new Error(`Маршрут не знайдено: ${req.originalUrl}`));
});

// Обробка помилок (має бути останнім)
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Сервер запущено на порту ${PORT}`);
});