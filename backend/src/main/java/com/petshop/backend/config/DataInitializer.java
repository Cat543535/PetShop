package com.petshop.backend.config;

import com.petshop.backend.entity.Category;
import com.petshop.backend.entity.Product;
import com.petshop.backend.entity.Role;
import com.petshop.backend.entity.User;
import com.petshop.backend.repository.CategoryRepository;
import com.petshop.backend.repository.OrderRepository;
import com.petshop.backend.repository.ProductRepository;
import com.petshop.backend.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

@Component
public class DataInitializer implements CommandLineRunner {

    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;
    private final OrderRepository orderRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    private static final String DOG_IMG = "https://wallpapercave.com/wp/Ix0ZfCP.jpg";
    private static final String CAT_IMG = "https://www.sabinovetcare.com/wp-content/uploads/sites/169/2021/11/cat-318794-scaled.jpg";

    public DataInitializer(CategoryRepository categoryRepository,
                           ProductRepository productRepository,
                           OrderRepository orderRepository,
                           UserRepository userRepository,
                           PasswordEncoder passwordEncoder) {
        this.categoryRepository = categoryRepository;
        this.productRepository = productRepository;
        this.orderRepository = orderRepository;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) throws Exception {
        if (categoryRepository.count() > 0) {
            System.out.println("База данных уже содержит данные. Инициализация пропущена.");
            return;
        }


        System.out.println("База пустая. Создаем стартовые данные...");

        // 1. Создаем категории
        Category catCategory = new Category();
        catCategory.setName("Cats");
        categoryRepository.save(catCategory);

        Category dogCategory = new Category();
        dogCategory.setName("Dogs");
        categoryRepository.save(dogCategory);

        // 2. Создаем Админа
        User admin = new User();
        admin.setEmail("admin@shop.com");
        admin.setPassword(passwordEncoder.encode("admin"));
        admin.setFullName("Главный Админ");
        admin.setRole(Role.ADMIN);
        userRepository.save(admin);

        // 3. Товары для СОБАК
        createProduct("Премиум корм для собак Royal Canin",
                "Полнорационный сухой корм.",
                new BigDecimal("2499.00"), 100, DOG_IMG, dogCategory);

        createProduct("Ошейник и поводок для собак",
                "Прочный нейлоновый ошейник.",
                new BigDecimal("1299.00"), 50, DOG_IMG, dogCategory);

        createProduct("Лакомства для собак",
                "Вкусные жевательные палочки.",
                new BigDecimal("599.00"), 200, DOG_IMG, dogCategory);

        // 4. Товары для КОШЕК
        createProduct("Интерактивная игрушка для кошек",
                "Умная игрушка с лазером.",
                new BigDecimal("899.00"), 80, CAT_IMG, catCategory);

        createProduct("Миска для корма",
                "Керамическая миска.",
                new BigDecimal("1499.00"), 45, CAT_IMG, catCategory);

        System.out.println("Стартовые данные успешно созданы!");
    }

    private void createProduct(String name, String desc, BigDecimal price, Integer stock, String img, Category cat) {
        Product p = new Product();
        p.setName(name);
        p.setDescription(desc);
        p.setPrice(price);
        p.setStockQuantity(stock);
        p.setImageUrl(img);
        p.setCategory(cat);
        productRepository.save(p);
    }
}