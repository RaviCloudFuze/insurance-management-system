package com.ravi.ims.policy.dto;

import com.ravi.ims.policy.PolicyType;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.LocalDate;

public record QuoteRequest(
        @NotNull PolicyType type,
        @NotNull @DecimalMin("0.01") BigDecimal coverageAmount,
        LocalDate dob
) {
}
