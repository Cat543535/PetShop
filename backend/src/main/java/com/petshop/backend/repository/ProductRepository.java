package com.petshop.backend.repository;

import com.petshop.backend.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ProductRepository extends JpaRepository<Product, Long> {
    // Найти все товары по ID категории
    List<Product> findByCategoryId(Long categoryId);
}