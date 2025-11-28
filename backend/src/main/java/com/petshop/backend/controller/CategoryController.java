package com.petshop.backend.controller;

import com.petshop.backend.entity.Category;
import com.petshop.backend.repository.CategoryRepository;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/categories")
@CrossOrigin(origins = "*")
public class CategoryController {

    private final CategoryRepository categoryRepository;

    public CategoryController(CategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    // GET http://localhost:8080/api/categories
    @GetMapping
    public List<Category> getAllCategories() {
        return categoryRepository.findAll();
    }
}