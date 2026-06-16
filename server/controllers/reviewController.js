const Review = require('../models/Review');
const Product = require('../models/Product');

// @desc    Отримати відгуки для товару
// @route   GET /api/reviews/:productId
// @access  Public
const getReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({ product: req.params.productId }).sort({ createdAt: -1 });
    res.json({ success: true, data: reviews });
  } catch (error) {
    next(error);
  }
};

// @desc    Додати відгук
// @route   POST /api/reviews/:productId
// @access  Private
const addReview = async (req, res, next) => {
  try {
    const { rating, comment } = req.body;

    const product = await Product.findById(req.params.productId);
    if (!product) {
      res.status(404);
      throw new Error('Товар не знайдено');
    }

    const existing = await Review.findOne({ product: req.params.productId, user: req.user._id });
    if (existing) {
      res.status(400);
      throw new Error('Ви вже залишили відгук на цей товар');
    }

    const review = await Review.create({
      product: req.params.productId,
      user: req.user._id,
      userName: req.user.name,
      rating: Number(rating),
      comment,
    });

    res.status(201).json({ success: true, data: review });
  } catch (error) {
    next(error);
  }
};

// @desc    Видалити відгук (адмін або власник)
// @route   DELETE /api/reviews/:id
// @access  Private
const deleteReview = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) {
      res.status(404);
      throw new Error('Відгук не знайдено');
    }

    const isOwner = review.user.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      res.status(403);
      throw new Error('Немає прав для видалення цього відгуку');
    }

    await review.deleteOne();
    res.json({ success: true, message: 'Відгук видалено' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getReviews, addReview, deleteReview };
