import React, { useState, useContext, createContext, PropsWithChildren } from 'react';
import { HashRouter, Routes, Route, Link, Outlet, Navigate, useParams, useLocation, useNavigate } from 'react-router-dom';
import { products as mockProducts, users as mockUsers, BRANDS, AGES } from './data';
import type { Product, User } from './types';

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

  const login = (email: string, pass: string) => {
    if (email === 'admin' && pass === 'admin') {
      const adminUser = mockUsers.find(u => u.role === 'ADMIN')!;
      setUser(adminUser);
      localStorage.setItem('petshop_user', JSON.stringify(adminUser));
      return true;
    }
    const foundUser = mockUsers.find(u => u.email === email);
    if (foundUser) {
      setUser(foundUser);
      localStorage.setItem('petshop_user', JSON.stringify(foundUser));
      return true;
    }
    return false;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('petshop_user');
  };

  const register = (email: string, _: string) => {
    const newUser: User = { id: Date.now(), email, role: 'CLIENT' };
    mockUsers.push(newUser);
    setUser(newUser);
    localStorage.setItem('petshop_user', JSON.stringify(newUser));
    return true;
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, register }}>
      {children}
    </AuthContext.Provider>
  );
};
const useAuth = () => useContext(AuthContext);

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
            <Link to="/cart" className="relative text-gray-600 hover:text-brand-blue">
              <ShoppingCartIcon />
              {/* Add cart count here if implementing cart */}
            </Link>
          </div>
        </div>
      </div>
    </header>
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
const ProductCard: React.FC<{ product: Product }> = ({ product }) => (
  <div className="bg-white rounded-lg shadow-md overflow-hidden transition-shadow hover:shadow-xl flex flex-col">
    <img src={product.imageUrl} alt={product.name} className="w-full h-48 object-cover" />
    <div className="p-4 flex flex-col flex-grow">
      <h3 className="text-lg font-semibold text-gray-800 mb-2 flex-grow">{product.name}</h3>
      <div className="flex items-center mb-2">
        {[...Array(5)].map((_, i) => <StarIcon key={i} filled={i < product.rating} />)}
      </div>
      <div className="flex items-baseline mb-4">
        <p className="text-xl font-bold text-brand-blue mr-2">{product.price} ₽</p>
        {product.oldPrice && <p className="text-sm text-gray-500 line-through">{product.oldPrice} ₽</p>}
      </div>
      <button className="w-full bg-brand-blue text-white py-2 rounded-lg font-semibold hover:bg-blue-700 transition-colors mt-auto">
        В корзину
      </button>
    </div>
  </div>
);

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
    const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
    const [sort, setSort] = useState('popularity');
    const [filters, setFilters] = useState({
        maxPrice: 5000,
        brands: [] as string[],
        age: 'all' as Product['age'] | 'all',
    });

    React.useEffect(() => {
        let currentProducts = mockProducts.filter(p => p.category === category);

        // Apply filters
        currentProducts = currentProducts.filter(p => p.price <= filters.maxPrice);
        if (filters.brands.length > 0) {
            currentProducts = currentProducts.filter(p => filters.brands.includes(p.brand));
        }
        if (filters.age !== 'all') {
            currentProducts = currentProducts.filter(p => p.age === filters.age);
        }
        
        // Apply sorting
        if (sort === 'price_asc') {
            currentProducts.sort((a, b) => a.price - b.price);
        } else if (sort === 'price_desc') {
            currentProducts.sort((a, b) => b.price - a.price);
        } else { // popularity (default)
             currentProducts.sort((a, b) => b.rating - a.rating);
        }

        setFilteredProducts(currentProducts);
    }, [category, filters, sort]);

    return (
        <div className="container mx-auto px-4 py-8">
            <div className="flex flex-col lg:flex-row gap-8">
                <FilterSidebar filters={filters} setFilters={setFilters} />
                <div className="w-full">
                    <div className="flex justify-between items-center mb-6 bg-white p-4 rounded-lg shadow-md">
                        <h2 className="text-2xl font-bold text-gray-800">Товары для {category === 'cat' ? 'кошек' : 'собак'}</h2>
                        <select value={sort} onChange={e => setSort(e.target.value)} className="border border-gray-300 rounded-md py-2 px-3 focus:outline-none focus:ring-2 focus:ring-brand-blue">
                            <option value="popularity">По популярности</option>
                            <option value="price_asc">По возрастанию цены</option>
                            <option value="price_desc">По убыванию цены</option>
                        </select>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                        {filteredProducts.map(product => <ProductCard key={product.id} product={product} />)}
                    </div>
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
  const [prods, setProds] = useState(mockProducts);

  const handleDelete = (id: number) => {
    if (window.confirm('Вы уверены, что хотите удалить этот товар?')) {
        setProds(prods.filter(p => p.id !== id));
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Товары</h1>
        <div className="flex items-center space-x-4">
            <div className="relative">
                 <input type="text" placeholder="Поиск товаров..." className="border rounded-full py-2 px-4 pl-10 focus:outline-none focus:ring-2 focus:ring-brand-blue" />
                 <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"><SearchIcon /></div>
            </div>
            <button className="flex items-center space-x-2 bg-brand-blue text-white py-2 px-4 rounded-lg font-semibold hover:bg-blue-700 transition-colors">
                <PlusIcon />
                <span>Добавить товар</span>
            </button>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left table-auto">
          <thead>
            <tr className="bg-gray-100 text-gray-600 uppercase text-sm">
              <th className="p-3">ID</th>
              <th className="p-3">Название</th>
              <th className="p-3">Категория</th>
              <th className="p-3">Цена</th>
              <th className="p-3">Рейтинг</th>
              <th className="p-3 text-center">Действия</th>
            </tr>
          </thead>
          <tbody>
            {prods.map(p => (
              <tr key={p.id} className="border-b hover:bg-gray-50">
                <td className="p-3 font-medium">{p.id}</td>
                <td className="p-3">{p.name}</td>
                <td className="p-3">{p.category === 'dog' ? 'Для собак' : 'Для кошек'}</td>
                <td className="p-3">
                    <span className="font-bold">{p.price} ₽</span>
                    {p.oldPrice && <span className="ml-2 text-gray-500 line-through text-sm">{p.oldPrice} ₽</span>}
                </td>
                <td className="p-3">{p.rating}/5</td>
                <td className="p-3">
                  <div className="flex justify-center items-center space-x-2">
                    <button className="text-blue-600 hover:text-blue-800"><EditIcon /></button>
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
const AdminPlaceholder = ({ title }: { title: string }) => (
    <div className="bg-white p-6 rounded-lg shadow-md">
        <h1 className="text-3xl font-bold text-gray-800">{title}</h1>
        <p className="mt-4 text-gray-600">Раздел в разработке.</p>
    </div>
);


// ROUTING
const ProtectedRoute = ({ children }: PropsWithChildren) => {
    const { user } = useAuth();
    if (!user || user.role !== 'ADMIN') {
        return <Navigate to="/login" replace />;
    }
    return <>{children}</>;
};

function App() {
  return (
    <AuthProvider>
        <HashRouter>
          <Routes>
            <Route path="/" element={<MainLayout />}>
              <Route index element={<HomePage />} />
              <Route path="products/:category" element={<ProductsPage />} />
              <Route path="login" element={<LoginPage />} />
              <Route path="register" element={<RegisterPage />} />
            </Route>
            <Route 
                path="/admin"
                element={<ProtectedRoute><AdminLayout /></ProtectedRoute>}
            >
                <Route index element={<Navigate to="products" replace />} />
                <Route path="products" element={<AdminProducts />} />
                <Route path="orders" element={<AdminPlaceholder title="Заказы"/>} />
                <Route path="categories" element={<AdminPlaceholder title="Категории"/>} />
                <Route path="users" element={<AdminPlaceholder title="Пользователи"/>} />
            </Route>
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </HashRouter>
    </AuthProvider>
  );
}

export default App;
