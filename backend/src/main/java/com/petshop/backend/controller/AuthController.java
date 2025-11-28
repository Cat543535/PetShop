package com.petshop.backend.controller;

import com.petshop.backend.entity.Role;
import com.petshop.backend.entity.User;
import com.petshop.backend.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public AuthController(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // 1. РЕГИСТРАЦИЯ
    @PostMapping("/register")
    public User register(@RequestBody RegisterRequest req) {
        if (userRepository.findByEmail(req.email).isPresent()) {
            throw new RuntimeException("Пользователь с таким email уже существует");
        }

        User user = new User();
        user.setEmail(req.email);
        user.setPassword(passwordEncoder.encode(req.password));
        user.setFullName(req.fullName != null ? req.fullName : "Пользователь");
        user.setRole(Role.USER); // По умолчанию все - обычные юзеры

        if (req.email.contains("admin")) {
            user.setRole(Role.ADMIN);
        }

        return userRepository.save(user);
    }

    // 2. ВХОД (LOGIN)
    @PostMapping("/login")
    public User login(@RequestBody LoginRequest req) {
        User user = userRepository.findByEmail(req.email)
                .orElseThrow(() -> new RuntimeException("Пользователь не найден"));

        // Проверяем пароль: сравниваем то, что ввел юзер, с хешем в базе
        if (!passwordEncoder.matches(req.password, user.getPassword())) {
            throw new RuntimeException("Неверный пароль");
        }

        return user; // Возвращаем пользователя (без пароля, т.к. @JsonIgnore)
    }

    // DTO классы для приема данных
    public record RegisterRequest(String email, String password, String fullName) {}
    public record LoginRequest(String email, String password) {}
}