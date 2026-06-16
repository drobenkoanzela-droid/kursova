const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Перевірка JWT токена
const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];

      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      req.user = await User.findById(decoded.id).select('-password');

      if (!req.user) {
        res.status(401);
        throw new Error('Користувача не знайдено');
      }

      next();
    } catch (error) {
      res.status(401);
      next(new Error('Не авторизовано, недійсний токен'));
    }
  } else {
    res.status(401);
    next(new Error('Не авторизовано, відсутній токен'));
  }
};

// Перевірка ролі admin
const admin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(403);
    next(new Error('Доступ заборонено: потрібні права адміністратора'));
  }
};

module.exports = { protect, admin };
