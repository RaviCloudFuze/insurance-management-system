package com.ravi.ims.policy.dto;

import com.ravi.ims.policy.Policy;
import com.ravi.ims.policy.PolicyStatus;
import com.ravi.ims.policy.PolicyType;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

public record PolicyResponse(
        Long id,
        String policyNumber,
        Long customerId,
        String customerName,
        Long agentId,
        PolicyType type,
        PolicyStatus status,
        BigDecimal coverageAmount,
        BigDecimal premiumAmount,
        LocalDate startDate,
        LocalDate endDate,
        Instant createdAt
) {
    public static PolicyResponse from(Policy p, String customerName) {
        return new PolicyResponse(
                p.getId(),
                p.getPolicyNumber(),
                p.getCustomerId(),
                customerName,
                p.getAgentId(),
                p.getType(),
                p.getStatus(),
                p.getCoverageAmount(),
                p.getPremiumAmount(),
                p.getStartDate(),
                p.getEndDate(),
                p.getCreatedAt()
        );
    }
}
