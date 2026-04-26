package com.ravi.ims.claim.dto;

import com.ravi.ims.claim.Claim;
import com.ravi.ims.claim.ClaimStatus;

import java.math.BigDecimal;
import java.time.Instant;

public record ClaimResponse(
        Long id,
        String claimNumber,
        Long policyId,
        String policyNumber,
        BigDecimal amount,
        String description,
        ClaimStatus status,
        Long reviewedBy,
        Instant reviewedAt,
        Instant filedAt
) {
    public static ClaimResponse from(Claim c, String policyNumber) {
        return new ClaimResponse(
                c.getId(),
                c.getClaimNumber(),
                c.getPolicyId(),
                policyNumber,
                c.getAmount(),
                c.getDescription(),
                c.getStatus(),
                c.getReviewedBy(),
                c.getReviewedAt(),
                c.getFiledAt()
        );
    }
}
