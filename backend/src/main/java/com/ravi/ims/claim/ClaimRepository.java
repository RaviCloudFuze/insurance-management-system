package com.ravi.ims.claim;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ClaimRepository extends JpaRepository<Claim, Long> {

    boolean existsByClaimNumber(String claimNumber);

    @Query("""
            SELECT c FROM Claim c
            WHERE (:q IS NULL OR LOWER(c.claimNumber) LIKE LOWER(CONCAT('%', :q, '%')))
              AND (:status IS NULL OR c.status = :status)
              AND (:policyId IS NULL OR c.policyId = :policyId)
            """)
    Page<Claim> search(@Param("q") String q,
                       @Param("status") ClaimStatus status,
                       @Param("policyId") Long policyId,
                       Pageable pageable);

    long countByStatus(ClaimStatus status);
}
