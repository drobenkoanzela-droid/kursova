// Скрипт для заповнення колекції категорій початковими значеннями
// Запуск: node seedCategories.js
const dotenv = require('dotenv');
dotenv.config();
const connectDB = require('./config/db');
const Category = require('./models/Category');

const defaultCategories = [
  'Інструменти',
  'Фарби та лаки',
  'Сантехніка',
  'Електрика',
  'Оздоблювальні матеріали',
];

const run = async () => {
  await connectDB();

  for (const name of defaultCategories) {
    const exists = await Category.findOne({ name });
    if (!exists) {
      await Category.create({ name });
      console.log(`✅ Додано категорію: ${name}`);
    } else {
      console.log(`— Категорія вже існує: ${name}`);
    }
  }

  process.exit(0);
};

run();
