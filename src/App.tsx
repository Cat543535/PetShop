import React, { useState, useContext, createContext, PropsWithChildren } from 'react';
import { HashRouter, Routes, Route, Link, Outlet, Navigate, useParams, useLocation, useNavigate } from 'react-router-dom';
import { products as mockProducts, users as mockUsers, BRANDS, AGES } from './data';
import type { Product, User, CartItem } from './types';

// ICONS
const Icon = ({ children, className = '' }: PropsWithChildren<{ className?: string }>) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>{children}</svg>
);

const SearchIcon: React.FC = () => <Icon><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></Icon>;
const UserIcon: React.FC = () => <Icon><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></Icon>;
const ShoppingCartIcon: React.FC = () => <Icon><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></Icon>;
const StarIcon: React.FC<{ filled?: boolean }> = ({ filled = true }) => <Icon className={`w-5 h-5 ${filled ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></Icon>;
const EditIcon: React.FC = () => <Icon className="w-5 h-5"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></Icon>;
const TrashIcon: React.FC = () => <Icon className="w-5 h-5"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></Icon>;
const PlusIcon: React.FC = () => <Icon className="w-5 h-5"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></Icon>;
const LogOutIcon: React.FC = () => <Icon className="w-5 h-5"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></Icon>;

// AUTH CONTEXT
interface AuthContextType {
  user: User | null;
  login: (email: string, pass: string) => boolean;
  logout: () => void;
  register: (email: string, pass: string) => boolean;
}
const AuthContext = createContext<AuthContextType>(null!);

const AuthProvider = ({ children }: PropsWithChildren) => {
  const [user, setUser] = useState<User | null>(() => {
    const storedUser = localStorage.getItem('petshop_user');
    return storedUser ? JSON.parse(storedUser) : null;
  });

  // РЕАЛЬНЫЙ ЛОГИН
  const login = async (email: string, pass: string) => {
    try {
        const res = await fetch('http://localhost:8080/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password: pass })
        });

        if (!res.ok) {
            alert('Ошибка входа: Неверный логин или пароль');
            return false;
        }

        const data = await res.json();
        setUser(data);
        localStorage.setItem('petshop_user', JSON.stringify(data));
        return true;
    } catch (err) {
        alert('Ошибка сети');
        console.error(err);
        return false;
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('petshop_user');
  };

  // РЕАЛЬНАЯ РЕГИСТРАЦИЯ
  const register = async (email: string, pass: string) => {
    try {
        const res = await fetch('http://localhost:8080/api/auth/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password: pass, fullName: 'Новый Клиент' })
        });

        if (!res.ok) {
            // Пытаемся прочитать текст ошибки с сервера
            // (Так как сервер кидает RuntimeException, Spring вернет JSON с error)
            alert('Ошибка регистрации: Возможно, email уже занят');
            return false;
        }

        const data = await res.json();
        setUser(data);
        localStorage.setItem('petshop_user', JSON.stringify(data));
        return true;
    } catch (err) {
        alert('Ошибка сети');
        console.error(err);
        return false;
    }
  };

  return (
    // @ts-ignore - игнорируем ошибку типов для простоты
    <AuthContext.Provider value={{ user, login, logout, register }}>
      {children}
    </AuthContext.Provider>
  );
};
const useAuth = () => useContext(AuthContext);

// CART CONTEXT
interface CartContextType {
  items: CartItem[];
  addToCart: (product: Product) => void;
  removeFromCart: (productId: number) => void;
  clearCart: () => void;
  total: number;
}
const CartContext = createContext<CartContextType>(null!);

const CartProvider = ({ children }: PropsWithChildren) => {
  const [items, setItems] = useState<CartItem[]>(() => {
      const saved = localStorage.getItem('petshop_cart');
      return saved ? JSON.parse(saved) : [];
  });

  const total = items.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);

  // Сохраняем в localStorage при каждом изменении
  React.useEffect(() => {
      localStorage.setItem('petshop_cart', JSON.stringify(items));
  }, [items]);

  const addToCart = (product: Product) => {
      setItems(prev => {
          const existing = prev.find(i => i.product.id === product.id);
          if (existing) {
              return prev.map(i => i.product.id === product.id ? { ...i, quantity: i.quantity + 1 } : i);
          }
          return [...prev, { product, quantity: 1 }];
      });
      alert('Товар добавлен в корзину!');
  };

  const removeFromCart = (id: number) => {
      setItems(prev => prev.filter(i => i.product.id !== id));
  };
  
  const clearCart = () => setItems([]);

  return (
    <CartContext.Provider value={{ items, addToCart, removeFromCart, clearCart, total }}>
      {children}
    </CartContext.Provider>
  );
};
const useCart = () => useContext(CartContext);

// LAYOUT COMPONENTS
const Header = () => {
  const { user } = useAuth();

  return (
    <header className="bg-white shadow-sm sticky top-0 z-10">
      <div className="container mx-auto px-4 py-3">
        <div className="flex justify-between items-center">
          <Link to="/" className="text-2xl font-bold text-brand-blue">PetShop</Link>
          <nav className="hidden md:flex items-center space-x-6 text-gray-600">
            <Link to="/products/cat" className="hover:text-brand-blue">Для кошек</Link>
            <Link to="/products/dog" className="hover:text-brand-blue">Для собак</Link>
            <Link to="#" className="hover:text-brand-blue">Акции</Link>
            <Link to="#" className="hover:text-brand-blue">О нас</Link>
            <Link to="#" className="hover:text-brand-blue">Доставка и оплата</Link>
          </nav>
          <div className="flex items-center space-x-4">
            <div className="relative hidden sm:block">
              <input type="text" placeholder="Поиск товаров..." className="border rounded-full py-1.5 px-4 pl-10 w-48 focus:outline-none focus:ring-2 focus:ring-brand-blue" />
              <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                <SearchIcon />
              </div>
            </div>
            <div className="flex items-center space-x-2 text-gray-600">
                {user ? (
                    <>
                        <UserIcon />
                        <span>Добро пожаловать, {user.email === 'admin' ? 'admin' : user.email.split('@')[0]}</span>
                        {user.role === 'ADMIN' && <Link to="/admin" className="text-sm text-brand-blue hover:underline">(Панель)</Link>}
                    </>
                ) : (
                    <Link to="/login" className="flex items-center space-x-2 hover:text-brand-blue">
                        <UserIcon />
                        <span>Войти</span>
                    </Link>
                )}
            </div>
              <Link to="/cart" className="relative text-gray-600 hover:text-brand-blue flex items-center">
                  <ShoppingCartIcon />
                  <CartBadge />
              </Link>
          </div>
        </div>
      </div>
    </header>
  );
};

const CartPage = () => {
    const { items, removeFromCart, clearCart, total } = useCart();
    const { user } = useAuth();
    const navigate = useNavigate();

    const handleCheckout = () => {
        if (!user) {
            alert('Для оформления заказа нужно войти!');
            navigate('/login');
            return;
        }

        const orderData = {
            email: user.email,
            address: "г. Москва, ул. Пушкина, д. 1 (Тестовый адрес)",
            items: items.map(i => ({ productId: i.product.id, quantity: i.quantity }))
        };

        fetch('http://localhost:8080/api/orders', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(orderData)
        })
            .then(res => {
                if (!res.ok) throw new Error('Ошибка заказа');
                return res.json();
            })
            .then(() => {
                alert('Заказ успешно оформлен! Менеджер свяжется с вами.');
                clearCart();
                navigate('/');
            })
            .catch(err => alert('Ошибка: ' + err));
    };

    if (items.length === 0) return (
        <div className="container mx-auto px-4 py-12 text-center">
            <h2 className="text-3xl font-bold mb-4">Корзина пуста 😿</h2>
            <Link to="/" className="text-brand-blue hover:underline">Вернуться в каталог</Link>
        </div>
    );

    return (
        <div className="container mx-auto px-4 py-8">
            <h1 className="text-3xl font-bold mb-8">Корзина</h1>
            <div className="bg-white rounded-lg shadow-md p-6">
                {items.map(item => (
                    <div key={item.product.id} className="flex items-center justify-between border-b py-4 last:border-0">
                        <div className="flex items-center space-x-4">
                            <img src={item.product.imageUrl} className="w-16 h-16 object-cover rounded" alt="" />
                            <div>
                                <h3 className="font-bold">{item.product.name}</h3>
                                <p className="text-gray-500">{item.quantity} шт x {item.product.price} ₽</p>
                            </div>
                        </div>
                        <div className="flex items-center space-x-4">
                            <p className="font-bold text-lg">{item.product.price * item.quantity} ₽</p>
                            <button onClick={() => removeFromCart(item.product.id)} className="text-red-500 hover:text-red-700">
                                <TrashIcon />
                            </button>
                        </div>
                    </div>
                ))}
                <div className="mt-8 flex justify-end flex-col items-end border-t pt-4">
                    <p className="text-2xl font-bold mb-4">Итого: {total} ₽</p>
                    <button onClick={handleCheckout} className="bg-green-600 text-white px-8 py-3 rounded-lg font-bold hover:bg-green-700 text-lg">
                        Оформить заказ
                    </button>
                </div>
            </div>
        </div>
    );
};

const Footer = () => (
  <footer className="bg-brand-dark text-white mt-auto">
    <div className="container mx-auto px-4 py-8">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        <div>
          <h3 className="font-bold mb-4">Навигация</h3>
          <ul className="space-y-2">
            <li><Link to="/products/cat" className="hover:underline">Для кошек</Link></li>
            <li><Link to="/products/dog" className="hover:underline">Для собак</Link></li>
            <li><Link to="#" className="hover:underline">Акции</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="font-bold mb-4">Информация для клиентов</h3>
          <ul className="space-y-2">
            <li><Link to="#" className="hover:underline">Доставка и оплата</Link></li>
            <li><Link to="#" className="hover:underline">О нас</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="font-bold mb-4">Контакты</h3>
          <p>+7 (800) 555-35-35</p>
          <p>support@petshop.com</p>
        </div>
        <div>
          <h3 className="font-bold mb-4">Мы в соцсетях</h3>
          {/* Social icons would go here */}
        </div>
      </div>
    </div>
  </footer>
);

const MainLayout = () => (
  <div className="flex flex-col min-h-screen">
    <Header />
    <main className="flex-grow">
      <Outlet />
    </main>
    <Footer />
  </div>
);

// REUSABLE COMPONENTS
const ProductCard: React.FC<{ product: Product }> = ({ product }) => {
    const { addToCart } = useCart(); // Подключаем хук
    return (
        <div className="bg-white rounded-lg shadow-md overflow-hidden transition-shadow hover:shadow-xl flex flex-col">
            <img src={product.imageUrl || 'https://via.placeholder.com/300'} alt={product.name} className="w-full h-48 object-cover" />
            <div className="p-4 flex flex-col flex-grow">
                <h3 className="text-lg font-semibold text-gray-800 mb-2 flex-grow">{product.name}</h3>
                <div className="flex items-center mb-2">
                    {[...Array(5)].map((_, i) => <StarIcon key={i} filled={i < (product.rating || 5)} />)}
                </div>
                <div className="flex items-baseline mb-4">
                    <p className="text-xl font-bold text-brand-blue mr-2">{product.price} ₽</p>
                </div>
                {/* КНОПКА СТАЛА РАБОЧЕЙ */}
                <button onClick={() => addToCart(product)} className="w-full bg-brand-blue text-white py-2 rounded-lg font-semibold hover:bg-blue-700 transition-colors mt-auto">
                    В корзину
                </button>
            </div>
        </div>
    );
};

const FilterSidebar = ({filters, setFilters}: {
    filters: any,
    setFilters: React.Dispatch<React.SetStateAction<any>>
}) => {
    const handlePriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFilters((prev: any) => ({ ...prev, maxPrice: parseInt(e.target.value, 10) }));
    };
    
    const handleBrandChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { value, checked } = e.target;
        setFilters((prev: any) => {
            const newBrands = checked ? [...prev.brands, value] : prev.brands.filter((b: string) => b !== value);
            return { ...prev, brands: newBrands };
        });
    };

    const handleAgeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFilters((prev: any) => ({ ...prev, age: e.target.value as Product['age'] | 'all' }));
    };

    return (
        <div className="w-full lg:w-64 bg-white p-6 rounded-lg shadow-md">
            <h3 className="text-xl font-bold mb-4">Фильтры</h3>
            
            <div className="mb-6">
                <h4 className="font-semibold mb-2">Цена</h4>
                <input type="range" min="0" max="5000" value={filters.maxPrice} onChange={handlePriceChange} className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer" />
                <div className="flex justify-between text-sm text-gray-600 mt-1">
                    <span>0 ₽</span>
                    <span>{filters.maxPrice} ₽</span>
                </div>
            </div>

            <div className="mb-6">
                <h4 className="font-semibold mb-2">Бренд</h4>
                <div className="space-y-2">
                    {BRANDS.map(brand => (
                        <label key={brand} className="flex items-center">
                            <input type="checkbox" value={brand} checked={filters.brands.includes(brand)} onChange={handleBrandChange} className="h-4 w-4 rounded border-gray-300 text-brand-blue focus:ring-brand-blue"/>
                            <span className="ml-2 text-gray-700">{brand}</span>
                        </label>
                    ))}
                </div>
            </div>

            <div>
                <h4 className="font-semibold mb-2">Возраст животного</h4>
                <div className="space-y-2">
                    <label className="flex items-center">
                        <input type="radio" name="age" value="all" checked={filters.age === 'all'} onChange={handleAgeChange} className="h-4 w-4 border-gray-300 text-brand-blue focus:ring-brand-blue"/>
                        <span className="ml-2 text-gray-700">Все</span>
                    </label>
                    {AGES.map(age => (
                        <label key={age.key} className="flex items-center">
                            <input type="radio" name="age" value={age.key} checked={filters.age === age.key} onChange={handleAgeChange} className="h-4 w-4 border-gray-300 text-brand-blue focus:ring-brand-blue"/>
                            <span className="ml-2 text-gray-700">{age.name}</span>
                        </label>
                    ))}
                </div>
            </div>
        </div>
    );
};

// PAGES
const HomePage = () => (
  <div className="container mx-auto px-4 py-12">
    <div className="text-center mb-12">
      <h1 className="text-4xl font-bold text-gray-800">Добро пожаловать!</h1>
    </div>
    <div className="text-center mb-10">
      <h2 className="text-2xl text-gray-600">Выберите категорию</h2>
    </div>
    <div className="flex flex-col md:flex-row justify-center items-center gap-8">
      <Link to="/products/cat" className="group">
        <div className="bg-white rounded-lg shadow-md overflow-hidden transition-shadow hover:shadow-2xl w-80">
          <img src="https://www.sabinovetcare.com/wp-content/uploads/sites/169/2021/11/cat-318794-scaled.jpg" alt="Товары для кошек" className="w-full h-64 object-cover" />
          <div className="p-4 border-t border-gray-200">
            <p className="text-center text-lg font-semibold text-gray-700 group-hover:text-brand-blue">Товары для кошек</p>
          </div>
        </div>
      </Link>
      <Link to="/products/dog" className="group">
        <div className="bg-white rounded-lg shadow-md overflow-hidden transition-shadow hover:shadow-2xl w-80">
          <img src="https://wallpapercave.com/wp/Ix0ZfCP.jpg" alt="Товары для собак" className="w-full h-64 object-cover" />
          <div className="p-4 border-t border-gray-200">
            <p className="text-center text-lg font-semibold text-gray-700 group-hover:text-brand-blue">Товары для собак</p>
          </div>
        </div>
      </Link>
    </div>
  </div>
);

const ProductsPage = () => {
    const { category } = useParams<{ category: 'cat' | 'dog' }>();
    const [products, setProducts] = useState<Product[]>([]); // Все товары с сервера
    const [filteredProducts, setFilteredProducts] = useState<Product[]>([]); // Товары после фильтрации
    const [loading, setLoading] = useState(true);

    const [sort, setSort] = useState('popularity');
    const [filters, setFilters] = useState({
        maxPrice: 5000,
        brands: [] as string[],
        age: 'all' as string,
    });

    // 1. ЗАГРУЗКА ДАННЫХ
    React.useEffect(() => {
        setLoading(true);
        fetch('http://localhost:8080/api/products')
            .then(res => res.json())
            .then((data: any[]) => {
                console.log("ДАННЫЕ С СЕРВЕРА:", data);

                const adaptedProducts = data.map(p => {
                    // Проверка на null, чтобы не было ошибок
                    const catName = p.category ? p.category.name.toLowerCase() : '';

                    return {
                        ...p,
                        rating: 5,
                        brand: 'PetShop',
                        age: 'adult',
                        categoryType: catName.includes('cat') ? 'cat' : 'dog'
                    };
                });
                setProducts(adaptedProducts);
                setLoading(false);
            })
            .catch(err => {
                console.error("ОШИБКА:", err);
                setLoading(false);
            });
    }, []);

    // 2. ФИЛЬТРАЦИЯ (Происходит уже на клиенте)
    React.useEffect(() => {
        if (loading) return;

        // Фильтруем по категории из URL (cat или dog)
        let currentProducts = products.filter((p: any) => p.categoryType === category);

        // Фильтр по цене
        currentProducts = currentProducts.filter(p => p.price <= filters.maxPrice);
        
        // Фильтр по бренду
        if (filters.brands.length > 0) {
            currentProducts = currentProducts.filter(p => p.brand && filters.brands.includes(p.brand));
        }
        
        // Фильтр по возрасту
        if (filters.age !== 'all') {
            currentProducts = currentProducts.filter(p => p.age === filters.age);
        }
        
        // Сортировка
        if (sort === 'price_asc') {
            currentProducts.sort((a, b) => a.price - b.price);
        } else if (sort === 'price_desc') {
            currentProducts.sort((a, b) => b.price - a.price);
        }

        setFilteredProducts(currentProducts);
    }, [category, filters, sort, products, loading]);

    if (loading) return <div className="p-10 text-center">Загрузка товаров...</div>;

    return (
        <div className="container mx-auto px-4 py-8">
            <div className="flex flex-col lg:flex-row gap-8">
                <FilterSidebar filters={filters} setFilters={setFilters} />
                <div className="w-full">
                    <div className="flex justify-between items-center mb-6 bg-white p-4 rounded-lg shadow-md">
                        <h2 className="text-2xl font-bold text-gray-800">
                            Товары для {category === 'cat' ? 'кошек' : 'собак'}
                        </h2>
                        <select value={sort} onChange={e => setSort(e.target.value)} className="border border-gray-300 rounded-md py-2 px-3 focus:outline-none focus:ring-2 focus:ring-brand-blue">
                            <option value="popularity">По популярности</option>
                            <option value="price_asc">По возрастанию цены</option>
                            <option value="price_desc">По убыванию цены</option>
                        </select>
                    </div>
                    
                    {filteredProducts.length === 0 ? (
                        <div className="text-center py-10 text-gray-500">Товары не найдены</div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                            {filteredProducts.map(product => <ProductCard key={product.id} product={product} />)}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

const AuthFormLayout = ({ children, title, subtitle }: PropsWithChildren<{title: string, subtitle: string}>) => (
  <div className="flex justify-center items-center py-16 bg-brand-light">
    <div className="w-full max-w-md bg-white p-8 rounded-xl shadow-lg">
      <div className="text-center mb-6">
        <h2 className="text-3xl font-bold text-gray-800">{title}</h2>
        <p className="text-gray-500 mt-2">{subtitle}</p>
      </div>
      {children}
    </div>
  </div>
);

const LoginPage = () => {
    const { login } = useAuth();
    const [email, setEmail] = useState('admin');
    const [password, setPassword] = useState('admin');
    const navigate = useNavigate();

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (login(email, password)) {
            navigate(email === 'admin' ? '/admin' : '/');
        } else {
            alert('Неверные учетные данные');
        }
    };
    
    return (
        <AuthFormLayout title="Вход в аккаунт" subtitle="Введите ваш email и пароль для входа">
            <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email или телефон</label>
                    <input type="text" value={email} onChange={e => setEmail(e.target.value)} className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-blue" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Пароль</label>
                    <input type="password" value={password} onChange={e => setPassword(e.target.value)} className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-blue" />
                    <div className="text-right mt-1">
                        <a href="#" className="text-sm text-brand-blue hover:underline">Забыли пароль?</a>
                    </div>
                </div>
                <button type="submit" className="w-full bg-brand-blue text-white py-2.5 rounded-md font-semibold hover:bg-blue-700 transition-colors">Войти</button>
            </form>
            <p className="text-center text-sm text-gray-600 mt-6">
                Нет аккаунта? <Link to="/register" className="font-medium text-brand-blue hover:underline">Зарегистрироваться</Link>
            </p>
        </AuthFormLayout>
    );
};
const RegisterPage = () => {
    const { register } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        const email = formData.get('email') as string;
        const password = formData.get('password') as string;
        const confirmPassword = formData.get('confirmPassword') as string;
        
        if (password !== confirmPassword) {
            alert("Пароли не совпадают");
            return;
        }

        if (register(email, password)) {
            navigate('/');
        }
    };

    return (
        <AuthFormLayout title="Регистрация" subtitle="Создайте новый аккаунт">
            <form onSubmit={handleSubmit} className="space-y-4">
                 <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email или телефон</label>
                    <input name="email" type="text" required className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-blue" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Пароль</label>
                    <input name="password" type="password" required className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-blue" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Повторите пароль</label>
                    <input name="confirmPassword" type="password" required className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-blue" />
                </div>
                <button type="submit" className="w-full bg-brand-blue text-white py-2.5 rounded-md font-semibold hover:bg-blue-700 transition-colors">Зарегистрироваться</button>
            </form>
            <p className="text-center text-sm text-gray-600 mt-6">
                Уже есть аккаунт? <Link to="/login" className="font-medium text-brand-blue hover:underline">Войти</Link>
            </p>
        </AuthFormLayout>
    );
};

// ADMIN PANEL
const AdminLayout = () => {
    const { logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    
    const navItems = [
        { path: '/admin/orders', label: 'Заказы' },
        { path: '/admin/products', label: 'Товары' },
        { path: '/admin/categories', label: 'Категории' },
        { path: '/admin/users', label: 'Пользователи' },
    ];

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div className="flex h-screen bg-gray-100">
            <aside className="w-64 bg-brand-dark text-white flex flex-col">
                <div className="p-6 text-2xl font-bold border-b border-gray-700">Панель администратора</div>
                <nav className="flex-grow p-4">
                    <ul className="space-y-2">
                        {navItems.map(item => (
                            <li key={item.path}>
                                <Link to={item.path} className={`block px-4 py-2 rounded-md transition-colors ${location.pathname === item.path ? 'bg-blue-500' : 'hover:bg-gray-700'}`}>{item.label}</Link>
                            </li>
                        ))}
                    </ul>
                </nav>
                <div className="p-4 border-t border-gray-700">
                    <button onClick={handleLogout} className="w-full flex items-center justify-center space-x-2 px-4 py-2 rounded-md bg-red-600 hover:bg-red-700">
                        <LogOutIcon />
                        <span>Выйти</span>
                    </button>
                </div>
            </aside>
            <main className="flex-1 p-8 overflow-y-auto">
                <Outlet />
            </main>
        </div>
    );
};

const AdminProducts = () => {
    const [prods, setProds] = useState<Product[]>([]);
    const [categories, setCategories] = useState<Category[]>([]); //Храним категории тут
    const [showForm, setShowForm] = useState(false);

    // Данные для новой формы
    const [newProduct, setNewProduct] = useState({
        name: '', description: '', price: '', categoryId: '', imageUrl: ''
    });

    // Загружаем и товары, и категории при запуске
    const loadData = () => {
        // 1. Товары
        fetch('http://localhost:8080/api/products')
            .then(res => res.json())
            .then(data => setProds(data))
            .catch(console.error);

        // 2. Категории
        fetch('http://localhost:8080/api/categories')
            .then(res => res.json())
            .then(data => {
                setCategories(data);
                if (data.length > 0) {
                    setNewProduct(prev => ({ ...prev, categoryId: data[0].id.toString() }));
                }
            })
            .catch(console.error);
    };

    React.useEffect(() => {
        loadData();
    }, []);

    const handleDelete = (id: number) => {
        if (window.confirm('Вы уверены?')) {
            fetch(`http://localhost:8080/api/products/${id}`, { method: 'DELETE' })
                .then(() => setProds(prods.filter(p => p.id !== id)))
                .catch(err => alert('Ошибка удаления: ' + err));
        }
    };

    const handleCreate = (e: React.FormEvent) => {
        e.preventDefault();

        const payload = {
            name: newProduct.name,
            description: newProduct.description,
            price: parseFloat(newProduct.price),
            stockQuantity: 10,
            imageUrl: newProduct.imageUrl || 'https://via.placeholder.com/300',
            categoryId: parseInt(newProduct.categoryId)
        };

        fetch('http://localhost:8080/api/products', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        })
            .then(res => {
                if (!res.ok) throw new Error('Ошибка сети');
                return res.json();
            })
            .then(() => {
                alert('Товар добавлен!');
                setShowForm(false);
                setNewProduct({ name: '', description: '', price: '', categoryId: categories[0]?.id.toString() || '', imageUrl: '' });
                loadData();
            })
            .catch(err => alert('Ошибка: ' + err));
    };

    return (
        <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-gray-800">Товары</h1>
                <button onClick={() => setShowForm(!showForm)} className="flex items-center space-x-2 bg-brand-blue text-white py-2 px-4 rounded-lg font-semibold hover:bg-blue-700 transition-colors">
                    <PlusIcon />
                    <span>{showForm ? 'Отмена' : 'Добавить товар'}</span>
                </button>
            </div>

            {showForm && (
                <form onSubmit={handleCreate} className="mb-8 p-4 bg-gray-50 rounded border border-gray-200">
                    <h3 className="font-bold mb-4">Новый товар</h3>
                    <div className="grid grid-cols-2 gap-4 mb-4">
                        <input placeholder="Название" required className="border p-2 rounded"
                               value={newProduct.name} onChange={e => setNewProduct({...newProduct, name: e.target.value})} />
                        <input placeholder="Цена" type="number" required className="border p-2 rounded"
                               value={newProduct.price} onChange={e => setNewProduct({...newProduct, price: e.target.value})} />
                        <input placeholder="Ссылка на картинку" className="border p-2 rounded"
                               value={newProduct.imageUrl} onChange={e => setNewProduct({...newProduct, imageUrl: e.target.value})} />

                        <select className="border p-2 rounded"
                                value={newProduct.categoryId} onChange={e => setNewProduct({...newProduct, categoryId: e.target.value})}>
                            {categories.map(cat => (
                                <option key={cat.id} value={cat.id}>
                                    {cat.name} (ID: {cat.id})
                                </option>
                            ))}
                        </select>

                    </div>
                    <textarea placeholder="Описание" className="w-full border p-2 rounded mb-4"
                              value={newProduct.description} onChange={e => setNewProduct({...newProduct, description: e.target.value})} />
                    <button type="submit" className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700">Сохранить</button>
                </form>
            )}

            <div className="overflow-x-auto">
                <table className="w-full text-left table-auto">
                    <thead>
                    <tr className="bg-gray-100 text-gray-600 uppercase text-sm">
                        <th className="p-3">ID</th>
                        <th className="p-3">Название</th>
                        <th className="p-3">Категория</th>
                        <th className="p-3">Цена</th>
                        <th className="p-3 text-center">Действия</th>
                    </tr>
                    </thead>
                    <tbody>
                    {prods.map(p => (
                        <tr key={p.id} className="border-b hover:bg-gray-50">
                            <td className="p-3 font-medium">{p.id}</td>
                            <td className="p-3">{p.name}</td>
                            <td className="p-3">{p.category ? p.category.name : '-'}</td>
                            <td className="p-3"><span className="font-bold">{p.price} ₽</span></td>
                            <td className="p-3">
                                <div className="flex justify-center items-center space-x-2">
                                    <button onClick={() => handleDelete(p.id)} className="text-red-600 hover:text-red-800"><TrashIcon /></button>
                                </div>
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};
const AdminOrders = () => {
    const [orders, setOrders] = useState<any[]>([]);

    React.useEffect(() => {
        // Загружаем заказы с сервера
        fetch('http://localhost:8080/api/orders')
            .then(res => res.json())
            .then(setOrders)
            .catch(console.error);
    }, []);

    return (
        <div className="bg-white p-6 rounded-lg shadow-md">
            <h1 className="text-3xl font-bold mb-6">Заказы</h1>
            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead className="bg-gray-100 text-gray-600 uppercase text-sm">
                    <tr>
                        <th className="p-3">ID</th>
                        <th className="p-3">Клиент</th>
                        <th className="p-3">Сумма</th>
                        <th className="p-3">Статус</th>
                        <th className="p-3">Состав заказа</th>
                    </tr>
                    </thead>
                    <tbody>
                    {orders.map(order => (
                        <tr key={order.id} className="border-b hover:bg-gray-50">
                            <td className="p-3 font-bold">#{order.id}</td>
                            <td className="p-3">
                                <div className="font-medium">{order.user ? order.user.email : 'Удален'}</div>
                                <div className="text-sm text-gray-500">{order.address}</div>
                            </td>
                            <td className="p-3 font-bold text-green-600">{order.totalAmount} ₽</td>
                            <td className="p-3">
                                    <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs font-semibold">
                                        {order.status}
                                    </span>
                            </td>
                            <td className="p-3 text-sm text-gray-600">
                                {/* Перебираем товары внутри заказа */}
                                {order.items && order.items.map((item: any) => (
                                    <div key={item.id}>
                                        {item.product.name} — {item.quantity} шт.
                                    </div>
                                ))}
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
                {orders.length === 0 && <p className="p-4 text-center text-gray-500">Заказов пока нет</p>}
            </div>
        </div>
    );
};


// ROUTING
const ProtectedRoute = ({ children }: PropsWithChildren) => {
    const { user } = useAuth();
    if (!user || user.role !== 'ADMIN') {
        return <Navigate to="/login" replace />;
    }
    return <>{children}</>;
};
const AdminPlaceholder = ({ title }: { title: string }) => (
    <div className="bg-white p-6 rounded-lg shadow-md">
        <h1 className="text-3xl font-bold text-gray-800">{title}</h1>
        <p className="mt-4 text-gray-600">Раздел в разработке.</p>
    </div>
);

// ЗНАЧОК КОРЗИНЫ
const CartBadge = () => {
    // @ts-ignore
    const { items } = useCart();
    if (items.length === 0) return null;
    return (
        <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
            {items.reduce((acc: number, item: any) => acc + item.quantity, 0)}
        </span>
    );
};

function App() {
    return (
        <AuthProvider>
            <CartProvider>
                <HashRouter>
                    <Routes>
                        <Route path="/" element={<MainLayout />}>
                            <Route index element={<HomePage />} />
                            <Route path="products/:category" element={<ProductsPage />} />
                            <Route path="login" element={<LoginPage />} />
                            <Route path="register" element={<RegisterPage />} />
                            <Route path="cart" element={<CartPage />} />
                        </Route>

                        <Route
                            path="/admin"
                            element={<ProtectedRoute><AdminLayout /></ProtectedRoute>}
                        >
                            <Route index element={<Navigate to="products" replace />} />
                            <Route path="products" element={<AdminProducts />} />
                            <Route path="orders" element={<AdminOrders />} />
                            <Route path="categories" element={<AdminPlaceholder title="Категории"/>} />
                            <Route path="users" element={<AdminPlaceholder title="Пользователи"/>} />
                        </Route>

                        <Route path="*" element={<Navigate to="/" />} />
                    </Routes>
                </HashRouter>
            </CartProvider>
        </AuthProvider>
    );
}

export default App;
