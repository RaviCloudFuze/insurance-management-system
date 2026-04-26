package com.ravi.ims.claim.dto;

import com.ravi.ims.claim.ClaimStatus;
import jakarta.validation.constraints.NotNull;

public record ClaimStatusUpdate(
        @NotNull ClaimStatus status
) {
}
