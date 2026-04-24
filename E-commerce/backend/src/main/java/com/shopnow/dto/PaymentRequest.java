package com.shopnow.dto;

import lombok.Data;

@Data
public class PaymentRequest {
    private String method; // CARD, UPI, COD
    private String cardNumber;
    private String cardExpiry;
    private String cardCvv;
    private String upiId;
}
