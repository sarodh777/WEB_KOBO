package com.shopnow.dto;

import lombok.Data;
import java.util.Map;

@Data
public class OrderRequest {
    private Map<Long, Integer> items; // productId -> quantity
    private String address;
    private String city;
    private String pincode;
    private String phone;
}
