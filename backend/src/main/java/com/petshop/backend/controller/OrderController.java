package com.petshop.backend.controller;

import com.petshop.backend.entity.*;
import com.petshop.backend.repository.*;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/api/orders")
@CrossOrigin(origins = "*")
public class OrderController {

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    public OrderController(OrderRepository orderRepository, ProductRepository productRepository, UserRepository userRepository) {
        this.orderRepository = orderRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
    }

    // 1. ОФОРМИТЬ ЗАКАЗ
    @PostMapping
    public Order createOrder(@RequestBody OrderRequest request) {
        // Находим пользователя по Email
        User user = userRepository.findByEmail(request.email)
                .orElseThrow(() -> new RuntimeException("Пользователь не найден"));

        Order order = new Order();
        order.setUser(user);
        order.setAddress(request.address);
        order.setStatus(OrderStatus.NEW);
        order.setItems(new ArrayList<>()); // Инициализируем список

        BigDecimal totalAmount = BigDecimal.ZERO;

        // Пробегаем по товарам из корзины
        for (OrderItemRequest itemRequest : request.items) {
            Product product = productRepository.findById(itemRequest.productId)
                    .orElseThrow(() -> new RuntimeException("Товар не найден"));

            OrderItem orderItem = new OrderItem();
            orderItem.setProduct(product);
            orderItem.setQuantity(itemRequest.quantity);
            orderItem.setPricePerItem(product.getPrice());
            orderItem.setOrder(order);

            order.getItems().add(orderItem);

            BigDecimal lineTotal = product.getPrice().multiply(new BigDecimal(itemRequest.quantity));
            totalAmount = totalAmount.add(lineTotal);
        }

        order.setTotalAmount(totalAmount);
        return orderRepository.save(order);
    }

    // 2. ПОЛУЧИТЬ ВСЕ ЗАКАЗЫ (Для админа)
    @GetMapping
    public List<Order> getAllOrders() {
        return orderRepository.findAll();
    }

    // DTO для приема данных
    public record OrderRequest(String email, String address, List<OrderItemRequest> items) {}
    public record OrderItemRequest(Long productId, Integer quantity) {}
}