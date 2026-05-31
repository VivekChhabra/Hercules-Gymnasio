package com.example.gymnasio.dto;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@Builder
public class FeeStatusDto {
    private Long userId;
    private String userName;
    private String email;
    private String phone;
    private LocalDate feeMonth;
    private BigDecimal amount;
    private Boolean isPaid;
    private Boolean reminderSent;
    private String status; // "PAID", "PENDING", "OVERDUE"
}
