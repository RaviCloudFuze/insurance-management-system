package com.ravi.ims.policy;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface PolicyRepository extends JpaRepository<Policy, Long> {

    boolean existsByPolicyNumber(String policyNumber);

    @Query("""
            SELECT p FROM Policy p
            WHERE (:q IS NULL OR LOWER(p.policyNumber) LIKE LOWER(CONCAT('%', :q, '%')))
              AND (:type IS NULL OR p.type = :type)
              AND (:status IS NULL OR p.status = :status)
              AND (:customerId IS NULL OR p.customerId = :customerId)
            """)
    Page<Policy> search(@Param("q") String q,
                        @Param("type") PolicyType type,
                        @Param("status") PolicyStatus status,
                        @Param("customerId") Long customerId,
                        Pageable pageable);

    long countByStatus(PolicyStatus status);

    List<Policy> findAllByCustomerId(Long customerId);
}
