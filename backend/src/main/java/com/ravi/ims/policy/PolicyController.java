package com.ravi.ims.policy;

import com.ravi.ims.common.dto.PageResponse;
import com.ravi.ims.policy.dto.*;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/policies")
@RequiredArgsConstructor
public class PolicyController {

    private final PolicyService service;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','AGENT','CUSTOMER')")
    public PageResponse<PolicyResponse> list(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) PolicyType type,
            @RequestParam(required = false) PolicyStatus status,
            @RequestParam(required = false) Long customerId,
            @PageableDefault(size = 20, sort = "id") Pageable pageable) {
        return PageResponse.from(service.search(q, type, status, customerId, pageable));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','AGENT','CUSTOMER')")
    public PolicyResponse get(@PathVariable Long id) {
        return service.get(id);
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN','AGENT')")
    public ResponseEntity<PolicyResponse> create(@Valid @RequestBody PolicyRequest request) {
        return ResponseEntity.status(201).body(service.create(request));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','AGENT')")
    public PolicyResponse update(@PathVariable Long id, @Valid @RequestBody PolicyRequest request) {
        return service.update(id, request);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/quote")
    @PreAuthorize("hasAnyRole('ADMIN','AGENT','CUSTOMER')")
    public QuoteResponse quote(@Valid @RequestBody QuoteRequest request) {
        return service.quote(request);
    }
}
