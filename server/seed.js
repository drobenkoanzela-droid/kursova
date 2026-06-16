// Скрипт для створення адміністратора
// Запуск: node seed.js
const dotenv = require('dotenv');
dotenv.config();
const connectDB = require('./config/db');
const User = require('./models/User');

const run = async () => {
  await connectDB();

  const exists = await User.findOne({ email: 'admin@buildstore.com' });
  if (exists) {
    console.log('Адмін вже існує');
    process.exit(0);
  }

  await User.create({
    name: 'Admin',
    email: 'admin@buildstore.com',
    password: 'admin123',
    role: 'admin',
  });

  console.log('✅ Адміністратор створений: admin@buildstore.com / admin123');
  process.exit(0);
};

run();
