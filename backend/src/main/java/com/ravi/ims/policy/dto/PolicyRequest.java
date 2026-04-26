package com.ravi.ims.policy.dto;

import com.ravi.ims.policy.PolicyStatus;
import com.ravi.ims.policy.PolicyType;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.time.LocalDate;

public record PolicyRequest(
        @NotNull Long customerId,
        Long agentId,
        @NotNull PolicyType type,
        @NotNull PolicyStatus status,
        @NotNull @DecimalMin("0.01") BigDecimal coverageAmount,
        @NotNull LocalDate startDate,
        @NotNull LocalDate endDate
) {
}
