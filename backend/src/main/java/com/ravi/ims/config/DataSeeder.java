package com.ravi.ims.config;

import com.ravi.ims.claim.Claim;
import com.ravi.ims.claim.ClaimRepository;
import com.ravi.ims.claim.ClaimStatus;
import com.ravi.ims.customer.Customer;
import com.ravi.ims.customer.CustomerRepository;
import com.ravi.ims.policy.Policy;
import com.ravi.ims.policy.PolicyRepository;
import com.ravi.ims.policy.PolicyStatus;
import com.ravi.ims.policy.PolicyType;
import com.ravi.ims.policy.PremiumCalculator;
import com.ravi.ims.user.Role;
import com.ravi.ims.user.User;
import com.ravi.ims.user.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

@Component
@Slf4j
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final CustomerRepository customerRepository;
    private final PolicyRepository policyRepository;
    private final ClaimRepository claimRepository;
    private final PasswordEncoder passwordEncoder;
    private final PremiumCalculator premiumCalculator;

    @Override
    @Transactional
    public void run(String... args) {
        User admin    = ensureUser("admin@ims.dev",    "Admin@123",    "Ada Admin",     Role.ADMIN);
        User agent    = ensureUser("agent@ims.dev",    "Agent@123",    "Alan Agent",    Role.AGENT);
        User customer = ensureUser("customer@ims.dev", "Customer@123", "Cara Customer", Role.CUSTOMER);

        if (customerRepository.count() > 0) {
            log.info("DataSeeder: customers already present, skipping demo data.");
            return;
        }

        Customer cara = customerRepository.save(Customer.builder()
                .userId(customer.getId())
                .fullName("Cara Customer")
                .email("customer@ims.dev")
                .phone("+1-555-0100")
                .address("221B Baker Street")
                .dob(LocalDate.of(1990, 5, 12))
                .build());

        Customer nolan = customerRepository.save(Customer.builder()
                .fullName("Nolan Walk-In")
                .email("nolan@example.com")
                .phone("+1-555-0101")
                .address("42 Elm Avenue")
                .dob(LocalDate.of(1985, 2, 3))
                .build());

        Customer priya = customerRepository.save(Customer.builder()
                .fullName("Priya Patel")
                .email("priya@example.com")
                .phone("+1-555-0102")
                .address("7 Ridge Road")
                .dob(LocalDate.of(1992, 11, 21))
                .build());

        Policy p1 = savePolicy("POL-2026-0001", cara,  agent, PolicyType.HEALTH,  PolicyStatus.ACTIVE,
                new BigDecimal("200000.00"), LocalDate.of(2026, 1, 1),  LocalDate.of(2027, 1, 1));
        Policy p2 = savePolicy("POL-2026-0002", nolan, agent, PolicyType.VEHICLE, PolicyStatus.ACTIVE,
                new BigDecimal("35000.00"),  LocalDate.of(2026, 2, 15), LocalDate.of(2027, 2, 15));
        savePolicy("POL-2026-0003", priya, agent, PolicyType.LIFE, PolicyStatus.ACTIVE,
                new BigDecimal("500000.00"), LocalDate.of(2026, 3, 10), LocalDate.of(2036, 3, 10));

        claimRepository.save(Claim.builder()
                .claimNumber("CLM-2026-0001")
                .policyId(p1.getId())
                .amount(new BigDecimal("2400.00"))
                .description("Routine hospital visit")
                .status(ClaimStatus.PENDING)
                .filedAt(Instant.now())
                .build());

        claimRepository.save(Claim.builder()
                .claimNumber("CLM-2026-0002")
                .policyId(p2.getId())
                .amount(new BigDecimal("1800.00"))
                .description("Minor rear-end collision")
                .status(ClaimStatus.APPROVED)
                .reviewedBy(admin.getId())
                .reviewedAt(Instant.now())
                .filedAt(Instant.now())
                .build());

        log.info("DataSeeder: demo data created.");
    }

    private User ensureUser(String email, String rawPassword, String fullName, Role role) {
        return userRepository.findByEmail(email).orElseGet(() -> userRepository.save(User.builder()
                .email(email)
                .password(passwordEncoder.encode(rawPassword))
                .fullName(fullName)
                .role(role)
                .enabled(true)
                .build()));
    }

    private Policy savePolicy(String number, Customer c, User agent, PolicyType type, PolicyStatus status,
                              BigDecimal coverage, LocalDate start, LocalDate end) {
        BigDecimal premium = premiumCalculator.calculate(type, coverage, c.getDob());
        return policyRepository.save(Policy.builder()
                .policyNumber(number)
                .customerId(c.getId())
                .agentId(agent.getId())
                .type(type)
                .status(status)
                .coverageAmount(coverage)
                .premiumAmount(premium)
                .startDate(start)
                .endDate(end)
                .build());
    }
}
