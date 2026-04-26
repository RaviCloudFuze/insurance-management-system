package com.ravi.ims.policy.dto;

import com.ravi.ims.policy.PolicyType;

import java.math.BigDecimal;

public record QuoteResponse(
        PolicyType type,
        BigDecimal coverageAmount,
        BigDecimal premiumAmount
) {
}
