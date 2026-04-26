package com.ravi.ims.claim;

import com.ravi.ims.claim.dto.ClaimRequest;
import com.ravi.ims.claim.dto.ClaimResponse;
import com.ravi.ims.claim.dto.ClaimStatusUpdate;
import com.ravi.ims.common.dto.PageResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/claims")
@RequiredArgsConstructor
public class ClaimController {

    private final ClaimService service;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','AGENT','CUSTOMER')")
    public PageResponse<ClaimResponse> list(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) ClaimStatus status,
            @RequestParam(required = false) Long policyId,
            @PageableDefault(size = 20, sort = "id") Pageable pageable) {
        return PageResponse.from(service.search(q, status, policyId, pageable));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','AGENT','CUSTOMER')")
    public ClaimResponse get(@PathVariable Long id) {
        return service.get(id);
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN','AGENT','CUSTOMER')")
    public ResponseEntity<ClaimResponse> create(@Valid @RequestBody ClaimRequest request) {
        return ResponseEntity.status(201).body(service.create(request));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ClaimResponse updateStatus(@PathVariable Long id, @Valid @RequestBody ClaimStatusUpdate update) {
        return service.updateStatus(id, update);
    }
}
