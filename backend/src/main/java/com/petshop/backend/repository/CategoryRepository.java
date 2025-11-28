package com.petshop.backend.repository;

import com.petshop.backend.entity.Category;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CategoryRepository extends JpaRepository<Category, Long> {
    // Spring сам поймет, как искать по имени
    Category findByName(String name);
}