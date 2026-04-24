package com.shopnow.controller;

import com.shopnow.dto.AdminStatsResponse;
import com.shopnow.model.User;
import com.shopnow.repository.UserRepository;
import com.shopnow.service.OrderService;
import com.shopnow.service.ProductService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final UserRepository userRepository;
    private final ProductService productService;
    private final OrderService orderService;

    // Dashboard stats
    @GetMapping("/stats")
    public ResponseEntity<AdminStatsResponse> getStats() {
        AdminStatsResponse stats = new AdminStatsResponse();
        stats.setTotalUsers(userRepository.count());
        stats.setTotalProducts(productService.countProducts());
        stats.setTotalOrders(orderService.countOrders());
        stats.setTotalRevenue(orderService.getTotalRevenue());
        stats.setPendingOrders(0); // simplified
        stats.setPaidOrders(0);
        stats.setDeliveredOrders(0);
        return ResponseEntity.ok(stats);
    }

    // All users
    @GetMapping("/users")
    public ResponseEntity<List<User>> getAllUsers() {
        return ResponseEntity.ok(userRepository.findAll());
    }

    // Delete a user
    @DeleteMapping("/users/{id}")
    public ResponseEntity<Void> deleteUser(@PathVariable Long id) {
        userRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
