package com.ravi.ims.claim;

import com.ravi.ims.claim.dto.ClaimRequest;
import com.ravi.ims.claim.dto.ClaimResponse;
import com.ravi.ims.claim.dto.ClaimStatusUpdate;
import com.ravi.ims.common.exception.ApiException;
import com.ravi.ims.common.exception.NotFoundException;
import com.ravi.ims.policy.Policy;
import com.ravi.ims.policy.PolicyRepository;
import com.ravi.ims.security.JwtPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.Year;
import java.util.Map;
import java.util.concurrent.ThreadLocalRandom;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class ClaimService {

    private final ClaimRepository claimRepository;
    private final PolicyRepository policyRepository;

    @Transactional(readOnly = true)
    public Page<ClaimResponse> search(String q, ClaimStatus status, Long policyId, Pageable pageable) {
        String query = (q == null || q.isBlank()) ? null : q.trim();
        Page<Claim> page = claimRepository.search(query, status, policyId, pageable);
        Map<Long, String> policyNumbers = resolvePolicyNumbers(
                page.getContent().stream().map(Claim::getPolicyId).collect(Collectors.toSet()));
        return page.map(c -> ClaimResponse.from(c, policyNumbers.getOrDefault(c.getPolicyId(), "—")));
    }

    @Transactional(readOnly = true)
    public ClaimResponse get(Long id) {
        Claim c = find(id);
        String policyNumber = policyRepository.findById(c.getPolicyId()).map(Policy::getPolicyNumber).orElse("—");
        return ClaimResponse.from(c, policyNumber);
    }

    public ClaimResponse create(ClaimRequest req) {
        Policy policy = policyRepository.findById(req.policyId())
                .orElseThrow(() -> new NotFoundException("Policy", req.policyId()));
        if (req.amount().compareTo(policy.getCoverageAmount()) > 0) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Claim amount cannot exceed policy coverage");
        }
        Claim claim = Claim.builder()
                .claimNumber(generateClaimNumber())
                .policyId(policy.getId())
                .amount(req.amount())
                .description(req.description())
                .status(ClaimStatus.PENDING)
                .filedAt(Instant.now())
                .build();
        return ClaimResponse.from(claimRepository.save(claim), policy.getPolicyNumber());
    }

    public ClaimResponse updateStatus(Long id, ClaimStatusUpdate update) {
        Claim c = find(id);
        if (update.status() == ClaimStatus.PENDING) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Cannot revert a claim to PENDING");
        }
        if (c.getStatus() != ClaimStatus.PENDING) {
            throw new ApiException(HttpStatus.CONFLICT, "Claim has already been reviewed");
        }
        c.setStatus(update.status());
        c.setReviewedAt(Instant.now());
        c.setReviewedBy(currentUserId());
        String policyNumber = policyRepository.findById(c.getPolicyId())
                .map(Policy::getPolicyNumber).orElse("—");
        return ClaimResponse.from(c, policyNumber);
    }

    Claim find(Long id) {
        return claimRepository.findById(id).orElseThrow(() -> new NotFoundException("Claim", id));
    }

    private Long currentUserId() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null) return null;
        Object principal = auth.getPrincipal();
        if (principal instanceof JwtPrincipal jp) return jp.id();
        return null;
    }

    private Map<Long, String> resolvePolicyNumbers(java.util.Set<Long> ids) {
        if (ids.isEmpty()) return Map.of();
        return policyRepository.findAllById(ids).stream()
                .collect(Collectors.toMap(Policy::getId, Policy::getPolicyNumber));
    }

    private String generateClaimNumber() {
        for (int i = 0; i < 5; i++) {
            String candidate = String.format("CLM-%d-%04d",
                    Year.now().getValue(),
                    ThreadLocalRandom.current().nextInt(1, 10_000));
            if (!claimRepository.existsByClaimNumber(candidate)) {
                return candidate;
            }
        }
        return "CLM-" + System.currentTimeMillis();
    }
}
