package com.ravi.ims.claim.dto;

import jakarta.validation.constraints.*;

import java.math.BigDecimal;

public record ClaimRequest(
        @NotNull Long policyId,
        @NotNull @DecimalMin("0.01") BigDecimal amount,
        @NotBlank @Size(max = 1000) String description
) {
}
