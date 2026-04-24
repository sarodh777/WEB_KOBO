package com.shopnow.service;

import com.shopnow.dto.PaymentRequest;
import com.shopnow.model.Order;
import com.shopnow.model.Payment;
import com.shopnow.repository.OrderRepository;
import com.shopnow.repository.PaymentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final OrderRepository orderRepository;

    public Payment processPayment(Long orderId, PaymentRequest request) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found"));

        // Simulate payment processing (replace with Razorpay in production)
        boolean success = simulatePayment(request);

        Payment payment = Payment.builder()
                .order(order)
                .method(request.getMethod())
                .amount(order.getTotalAmount())
                .status(success ? "SUCCESS" : "FAILED")
                .transactionId(success ? "TXN-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase() : null)
                .paidAt(success ? LocalDateTime.now() : null)
                .build();

        Payment saved = paymentRepository.save(payment);

        // Update order status if payment succeeded
        if (success) {
            order.setStatus("PAID");
            orderRepository.save(order);
        }

        return saved;
    }

    public Payment getPaymentByOrder(Long orderId) {
        return paymentRepository.findByOrderId(orderId)
                .orElseThrow(() -> new RuntimeException("Payment not found"));
    }

    // Simulate: COD always succeeds; card/UPI succeed if card number isn't all zeros
    private boolean simulatePayment(PaymentRequest request) {
        if ("COD".equals(request.getMethod())) return true;
        if (request.getCardNumber() != null && request.getCardNumber().replace(" ", "").matches("0+")) return false;
        return true; // simulate success
    }
}
