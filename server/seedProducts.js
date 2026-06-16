// Скрипт для заповнення бази тестовими товарами
// Запуск: node seedProducts.js
const dotenv = require('dotenv');
dotenv.config();
const connectDB = require('./config/db');
const Product = require('./models/Product');

const products = [
  // Інструменти
  {
    name: 'Дриль ударний Bosch GSB 13 RE',
    description: 'Потужний ударний дриль для побутових та професійних робіт. Патрон 13 мм, реверс, регулювання швидкості.',
    price: 2450,
    discount: 10,
    stock: 15,
    category: 'Інструменти',
    image: '',
  },
  {
    name: 'Шуруповерт акумуляторний Makita DF331D',
    description: 'Компактний бездротовий шуруповерт 10.8V з двома акумуляторами та зарядним пристроєм.',
    price: 3200,
    discount: 0,
    stock: 8,
    category: 'Інструменти',
    image: '',
  },
  {
    name: 'Набір інструментів 108 предметів',
    description: 'Універсальний набір ручного інструменту: ключі, біти, викрутки, у пластиковому кейсі.',
    price: 1350,
    discount: 15,
    stock: 20,
    category: 'Інструменти',
    image: '',
  },
  {
    name: 'Перфоратор Makita HR2470',
    description: 'Перфоратор 780 Вт з функцією свердління, ударного свердління та довбання.',
    price: 4800,
    discount: 5,
    stock: 6,
    category: 'Інструменти',
    image: '',
  },

  // Фарби та лаки
  {
    name: 'Фарба інтер\'єрна Snezka Latex 5л',
    description: 'Латексна фарба для стін і стелі, стійка до миття, біла, матова.',
    price: 850,
    discount: 0,
    stock: 30,
    category: 'Фарби та лаки',
    image: '',
  },
  {
    name: 'Емаль алкідна ПФ-115 синя 2.8кг',
    description: 'Атмосферостійка емаль для металевих та деревʼяних поверхонь, глянцева.',
    price: 420,
    discount: 8,
    stock: 25,
    category: 'Фарби та лаки',
    image: '',
  },
  {
    name: 'Лак паркетний водорозчинний 2.5л',
    description: 'Безбарвний лак на водній основі для дерев\'яних підлог, екологічний, без запаху.',
    price: 980,
    discount: 0,
    stock: 12,
    category: 'Фарби та лаки',
    image: '',
  },
  {
    name: 'Грунтовка глибокого проникнення 10л',
    description: 'Універсальна грунтовка для підготовки поверхонь перед фарбуванням та штукатуренням.',
    price: 380,
    discount: 12,
    stock: 40,
    category: 'Фарби та лаки',
    image: '',
  },

  // Сантехніка
  {
    name: 'Змішувач для кухні Grohe BauEdge',
    description: 'Однорукоятковий змішувач з висувним виливом, хром, керамічний картридж.',
    price: 2750,
    discount: 0,
    stock: 10,
    category: 'Сантехніка',
    image: '',
  },
  {
    name: 'Унітаз підвісний з інсталяцією',
    description: 'Комплект: підвісний унітаз, інсталяційна система, кнопка змиву, сидіння з мікроліфтом.',
    price: 6500,
    discount: 10,
    stock: 5,
    category: 'Сантехніка',
    image: '',
  },
  {
    name: 'Труба поліпропіленова 20мм (відрізок 2м)',
    description: 'PPR труба для систем гарячого та холодного водопостачання, армована.',
    price: 95,
    discount: 0,
    stock: 200,
    category: 'Сантехніка',
    image: '',
  },
  {
    name: 'Душова кабіна 90x90 з гідромасажем',
    description: 'Скляна душова кабіна з піддоном, гідромасажем та тропічним душем.',
    price: 12500,
    discount: 20,
    stock: 3,
    category: 'Сантехніка',
    image: '',
  },

  // Електрика
  {
    name: 'Кабель ВВГ-нг 3х2.5 (бухта 100м)',
    description: 'Силовий кабель для прокладки внутрішньої електропроводки, не поширює горіння.',
    price: 3100,
    discount: 0,
    stock: 18,
    category: 'Електрика',
    image: '',
  },
  {
    name: 'Автоматичний вимикач 16А Schneider Electric',
    description: 'Модульний автоматичний вимикач, крива С, для захисту групи освітлення/розеток.',
    price: 145,
    discount: 0,
    stock: 100,
    category: 'Електрика',
    image: '',
  },
  {
    name: 'LED-лампа 12W E27 (4шт)',
    description: 'Енергоощадна світлодіодна лампа, теплий білий колір, цоколь E27, упаковка 4 шт.',
    price: 220,
    discount: 25,
    stock: 60,
    category: 'Електрика',
    image: '',
  },
  {
    name: 'Розетка з заземленням Schneider Asfora (5шт)',
    description: 'Комплект сучасних розеток з заземленням та шторками безпеки, колір білий.',
    price: 650,
    discount: 5,
    stock: 35,
    category: 'Електрика',
    image: '',
  },

  // Оздоблювальні матеріали
  {
    name: 'Ламінат 33 клас Egger 8мм (упак. 2.4м²)',
    description: 'Вологостійкий ламінат для житлових та комерційних приміщень, текстура дуба.',
    price: 980,
    discount: 10,
    stock: 50,
    category: 'Оздоблювальні матеріали',
    image: '',
  },
  {
    name: 'Плитка керамічна 30x60 см (упак. 1.44м²)',
    description: 'Настінна плитка для ванної кімнати та кухні, глянцева, білий колір.',
    price: 540,
    discount: 0,
    stock: 70,
    category: 'Оздоблювальні матеріали',
    image: '',
  },
  {
    name: 'Гіпсокартон вологостійкий 12.5мм 1200x2500',
    description: 'Гіпсокартонний лист для вологих приміщень, зелений картон, армований.',
    price: 310,
    discount: 0,
    stock: 80,
    category: 'Оздоблювальні матеріали',
    image: '',
  },
  {
    name: 'Шпаклівка фінішна Ceresit CT 225 25кг',
    description: 'Готова до використання шпаклівка для фінішного оздоблення стін і стелі.',
    price: 470,
    discount: 15,
    stock: 45,
    category: 'Оздоблювальні матеріали',
    image: '',
  },
];

const run = async () => {
  await connectDB();

  await Product.deleteMany({});
  console.log('Старі товари видалено');

  await Product.insertMany(products);
  console.log(`✅ Додано ${products.length} товарів`);

  process.exit(0);
};

run().catch((err) => {
  console.error('Помилка:', err.message);
  process.exit(1);
});
