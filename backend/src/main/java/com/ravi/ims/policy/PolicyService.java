package com.ravi.ims.policy;

import com.ravi.ims.common.exception.ApiException;
import com.ravi.ims.common.exception.NotFoundException;
import com.ravi.ims.customer.Customer;
import com.ravi.ims.customer.CustomerRepository;
import com.ravi.ims.policy.dto.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Year;
import java.util.Map;
import java.util.concurrent.ThreadLocalRandom;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class PolicyService {

    private final PolicyRepository policyRepository;
    private final CustomerRepository customerRepository;
    private final PremiumCalculator premiumCalculator;

    @Transactional(readOnly = true)
    public Page<PolicyResponse> search(String q, PolicyType type, PolicyStatus status,
                                       Long customerId, Pageable pageable) {
        String query = (q == null || q.isBlank()) ? null : q.trim();
        Page<Policy> page = policyRepository.search(query, type, status, customerId, pageable);
        Map<Long, String> nameById = resolveCustomerNames(page.getContent().stream()
                .map(Policy::getCustomerId).collect(Collectors.toSet()));
        return page.map(p -> PolicyResponse.from(p, nameById.getOrDefault(p.getCustomerId(), "—")));
    }

    @Transactional(readOnly = true)
    public PolicyResponse get(Long id) {
        Policy p = find(id);
        String name = customerRepository.findById(p.getCustomerId()).map(Customer::getFullName).orElse("—");
        return PolicyResponse.from(p, name);
    }

    public PolicyResponse create(PolicyRequest req) {
        Customer customer = customerRepository.findById(req.customerId())
                .orElseThrow(() -> new NotFoundException("Customer", req.customerId()));
        validateDates(req);

        var premium = premiumCalculator.calculate(req.type(), req.coverageAmount(), customer.getDob());

        Policy p = Policy.builder()
                .policyNumber(generatePolicyNumber())
                .customerId(customer.getId())
                .agentId(req.agentId())
                .type(req.type())
                .status(req.status())
                .coverageAmount(req.coverageAmount())
                .premiumAmount(premium)
                .startDate(req.startDate())
                .endDate(req.endDate())
                .build();

        return PolicyResponse.from(policyRepository.save(p), customer.getFullName());
    }

    public PolicyResponse update(Long id, PolicyRequest req) {
        Policy p = find(id);
        Customer customer = customerRepository.findById(req.customerId())
                .orElseThrow(() -> new NotFoundException("Customer", req.customerId()));
        validateDates(req);

        var premium = premiumCalculator.calculate(req.type(), req.coverageAmount(), customer.getDob());

        p.setCustomerId(customer.getId());
        p.setAgentId(req.agentId());
        p.setType(req.type());
        p.setStatus(req.status());
        p.setCoverageAmount(req.coverageAmount());
        p.setPremiumAmount(premium);
        p.setStartDate(req.startDate());
        p.setEndDate(req.endDate());

        return PolicyResponse.from(p, customer.getFullName());
    }

    public void delete(Long id) {
        Policy p = find(id);
        policyRepository.delete(p);
    }

    public QuoteResponse quote(QuoteRequest req) {
        var premium = premiumCalculator.calculate(req.type(), req.coverageAmount(), req.dob());
        return new QuoteResponse(req.type(), req.coverageAmount(), premium);
    }

    Policy find(Long id) {
        return policyRepository.findById(id).orElseThrow(() -> new NotFoundException("Policy", id));
    }

    private Map<Long, String> resolveCustomerNames(java.util.Set<Long> ids) {
        if (ids.isEmpty()) return Map.of();
        return customerRepository.findAllById(ids).stream()
                .collect(Collectors.toMap(Customer::getId, Customer::getFullName));
    }

    private void validateDates(PolicyRequest req) {
        if (req.endDate().isBefore(req.startDate())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "endDate must be on or after startDate");
        }
    }

    private String generatePolicyNumber() {
        for (int i = 0; i < 5; i++) {
            String candidate = String.format("POL-%d-%04d",
                    Year.now().getValue(),
                    ThreadLocalRandom.current().nextInt(1, 10_000));
            if (!policyRepository.existsByPolicyNumber(candidate)) {
                return candidate;
            }
        }
        return "POL-" + System.currentTimeMillis();
    }
}
