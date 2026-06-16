const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Назва товару обовʼязкова'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Опис товару обовʼязковий'],
    },
    price: {
      type: Number,
      required: [true, 'Ціна обовʼязкова'],
      min: [0, 'Ціна не може бути відʼємною'],
    },
    discount: {
      type: Number,
      default: 0,
      min: [0, 'Знижка не може бути відʼємною'],
      max: [100, 'Знижка не може перевищувати 100%'],
    },
    stock: {
      type: Number,
      required: [true, 'Кількість на складі обовʼязкова'],
      min: [0, 'Кількість не може бути відʼємною'],
      default: 0,
    },
    image: {
      type: String,
      default: '',
    },
    imageUrl: {
      type: String,
      default: '',
    },
    category: {
      type: String,
      required: [true, 'Категорія обовʼязкова'],
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// Віртуальне поле — ціна зі знижкою
productSchema.virtual('priceWithDiscount').get(function () {
  return +(this.price * (1 - this.discount / 100)).toFixed(2);
});

productSchema.set('toJSON', { virtuals: true });
productSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Product', productSchema);
