package com.shopnow.dto;

import lombok.Data;
import java.math.BigDecimal;

@Data
public class AdminStatsResponse {
    private long totalUsers;
    private long totalProducts;
    private long totalOrders;
    private BigDecimal totalRevenue;
    private long pendingOrders;
    private long paidOrders;
    private long deliveredOrders;
}
