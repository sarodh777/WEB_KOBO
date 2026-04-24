package com.shopnow.controller;

import com.shopnow.dto.PaymentRequest;
import com.shopnow.model.Payment;
import com.shopnow.service.PaymentService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/payments")
@RequiredArgsConstructor
public class PaymentController {

    private final PaymentService paymentService;

    // Process payment for an order
    @PostMapping("/order/{orderId}")
    public ResponseEntity<Payment> pay(
            @PathVariable Long orderId,
            @RequestBody PaymentRequest request) {
        return ResponseEntity.ok(paymentService.processPayment(orderId, request));
    }

    // Get payment info for an order
    @GetMapping("/order/{orderId}")
    public ResponseEntity<Payment> getPayment(@PathVariable Long orderId) {
        return ResponseEntity.ok(paymentService.getPaymentByOrder(orderId));
    }
}
