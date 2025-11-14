import { Product, User } from './types';

export const BRANDS = ['Royal Canin', 'Pro Plan', 'Whiskas', 'Pedigree', 'Hill\'s', 'Acana'];
export const AGES = [
    { key: 'puppy', name: 'Щенки/Котята' },
    { key: 'adult', name: 'Взрослые' },
    { key: 'senior', name: 'Пожилые' },
] as const;

const DOG_IMAGE_URL = 'https://wallpapercave.com/wp/Ix0ZfCP.jpg';
const CAT_IMAGE_URL = 'https://www.sabinovetcare.com/wp-content/uploads/sites/169/2021/11/cat-318794-scaled.jpg';

export const products: Product[] = [
  {
    id: 1,
    name: 'Премиум корм для собак Royal Canin',
    category: 'dog',
    price: 2499,
    oldPrice: 2999,
    rating: 5,
    imageUrl: DOG_IMAGE_URL,
    brand: 'Royal Canin',
    age: 'adult',
    description: 'Полнорационный сухой корм для взрослых собак средних размеров (весом от 11 до 25 кг) в возрасте от 12 месяцев до 7 лет.'
  },
  {
    id: 2,
    name: 'Интерактивная игрушка для кошек',
    category: 'cat',
    price: 899,
    rating: 4,
    imageUrl: CAT_IMAGE_URL,
    brand: 'Pro Plan',
    age: 'adult',
    description: 'Увлекательная игрушка, которая не даст вашему коту скучать. Развивает инстинкты и поддерживает физическую форму.'
  },
  {
    id: 3,
    name: 'Ошейник и поводок для собак',
    category: 'dog',
    price: 1299,
    rating: 5,
    imageUrl: DOG_IMAGE_URL,
    brand: 'Pedigree',
    age: 'adult',
    description: 'Прочный и стильный комплект из ошейника и поводка для ежедневных прогулок. Регулируемый размер.'
  },
  {
    id: 4,
    name: 'Лакомства для собак',
    category: 'dog',
    price: 599,
    oldPrice: 799,
    rating: 5,
    imageUrl: DOG_IMAGE_URL,
    brand: 'Pedigree',
    age: 'adult',
    description: 'Вкусные и полезные лакомства для поощрения и дрессировки вашей собаки. Содержат витамины и минералы.'
  },
  {
    id: 5,
    name: 'Миска для корма с подставкой',
    category: 'cat',
    price: 1499,
    rating: 4,
    imageUrl: CAT_IMAGE_URL,
    brand: 'Whiskas',
    age: 'adult',
    description: 'Эргономичная миска на подставке для комфортного приема пищи. Предотвращает проблемы с пищеварением.'
  },
  {
    id: 6,
    name: 'Домик для кошки',
    category: 'cat',
    price: 3499,
    rating: 5,
    imageUrl: CAT_IMAGE_URL,
    brand: 'Hill\'s',
    age: 'adult',
    description: 'Уютный и мягкий домик, в котором ваша кошка будет чувствовать себя в безопасности и комфорте.'
  },
  {
    id: 7,
    name: 'Шампунь для собак гипоаллергенный',
    category: 'dog',
    price: 699,
    rating: 4,
    imageUrl: DOG_IMAGE_URL,
    brand: 'Acana',
    age: 'puppy',
    description: 'Нежный шампунь для щенков и собак с чувствительной кожей. Без отдушек и красителей.'
  },
  {
    id: 8,
    name: 'Когтеточка для кошек',
    category: 'cat',
    price: 1999,
    oldPrice: 2499,
    rating: 5,
    imageUrl: CAT_IMAGE_URL,
    brand: 'Royal Canin',
    age: 'adult',
    description: 'Прочная когтеточка из натуральных материалов. Помогает сохранить мебель и удовлетворяет естественные инстинкты кошки.'
  },
   {
    id: 9,
    name: 'Корм для щенков Pro Plan',
    category: 'dog',
    price: 2899,
    rating: 5,
    imageUrl: DOG_IMAGE_URL,
    brand: 'Pro Plan',
    age: 'puppy',
    description: 'Специально разработанный корм для здорового роста и развития щенков. Содержит комплекс OptiStart.'
  },
  {
    id: 10,
    name: 'Влажный корм для котят Whiskas',
    category: 'cat',
    price: 50,
    rating: 4,
    imageUrl: CAT_IMAGE_URL,
    brand: 'Whiskas',
    age: 'puppy',
    description: 'Нежные кусочки в желе, которые так любят котята. Содержит все необходимые питательные вещества для здорового роста.'
  },
  {
    id: 11,
    name: 'Корм для пожилых собак Hill\'s',
    category: 'dog',
    price: 3199,
    rating: 5,
    imageUrl: DOG_IMAGE_URL,
    brand: 'Hill\'s',
    age: 'senior',
    description: 'Сбалансированный корм для поддержания здоровья и активности пожилых собак старше 7 лет.'
  },
    {
    id: 12,
    name: 'Сухой корм для стерилизованных кошек',
    category: 'cat',
    price: 2399,
    rating: 5,
    imageUrl: CAT_IMAGE_URL,
    brand: 'Royal Canin',
    age: 'adult',
    description: 'Помогает поддерживать идеальный вес и здоровье мочевыделительной системы у стерилизованных кошек.'
  }
];

export const users: User[] = [
    {id: 1, email: 'admin', role: 'ADMIN'},
    {id: 2, email: 'client@example.com', role: 'CLIENT'}
];
