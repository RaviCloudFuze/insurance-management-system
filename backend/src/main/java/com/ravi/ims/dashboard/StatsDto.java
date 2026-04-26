package com.ravi.ims.dashboard;

import java.math.BigDecimal;
import java.util.List;

public record StatsDto(
        long totalCustomers,
        long totalPolicies,
        long activePolicies,
        long pendingClaims,
        long approvedClaims,
        BigDecimal estimatedAnnualRevenue,
        List<PolicyTypeSlice> policiesByType,
        List<ClaimStatusSlice> claimsByStatus
) {
    public record PolicyTypeSlice(String type, long count) {}
    public record ClaimStatusSlice(String status, long count) {}
}
