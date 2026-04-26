package com.ravi.ims.dashboard;

import com.ravi.ims.claim.ClaimRepository;
import com.ravi.ims.claim.ClaimStatus;
import com.ravi.ims.customer.CustomerRepository;
import com.ravi.ims.policy.Policy;
import com.ravi.ims.policy.PolicyRepository;
import com.ravi.ims.policy.PolicyStatus;
import com.ravi.ims.policy.PolicyType;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class DashboardService {

    private final CustomerRepository customerRepository;
    private final PolicyRepository policyRepository;
    private final ClaimRepository claimRepository;

    public StatsDto stats() {
        long totalCustomers = customerRepository.count();
        long totalPolicies  = policyRepository.count();
        long active         = policyRepository.countByStatus(PolicyStatus.ACTIVE);
        long pending        = claimRepository.countByStatus(ClaimStatus.PENDING);
        long approved       = claimRepository.countByStatus(ClaimStatus.APPROVED);

        List<Policy> policies = policyRepository.findAll();

        Map<PolicyType, Long> typeCounts = new EnumMap<>(PolicyType.class);
        BigDecimal revenue = BigDecimal.ZERO;
        for (Policy p : policies) {
            typeCounts.merge(p.getType(), 1L, Long::sum);
            if (p.getStatus() == PolicyStatus.ACTIVE && p.getPremiumAmount() != null) {
                revenue = revenue.add(p.getPremiumAmount());
            }
        }

        List<StatsDto.PolicyTypeSlice> byType = List.of(
                new StatsDto.PolicyTypeSlice("HEALTH",  typeCounts.getOrDefault(PolicyType.HEALTH, 0L)),
                new StatsDto.PolicyTypeSlice("VEHICLE", typeCounts.getOrDefault(PolicyType.VEHICLE, 0L)),
                new StatsDto.PolicyTypeSlice("LIFE",    typeCounts.getOrDefault(PolicyType.LIFE, 0L))
        );

        List<StatsDto.ClaimStatusSlice> byStatus = List.of(
                new StatsDto.ClaimStatusSlice("PENDING",  pending),
                new StatsDto.ClaimStatusSlice("APPROVED", approved),
                new StatsDto.ClaimStatusSlice("REJECTED", claimRepository.countByStatus(ClaimStatus.REJECTED))
        );

        return new StatsDto(
                totalCustomers,
                totalPolicies,
                active,
                pending,
                approved,
                revenue,
                byType,
                byStatus
        );
    }
}
