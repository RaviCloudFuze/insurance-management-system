package com.ravi.ims.customer.dto;

import com.ravi.ims.customer.Customer;

import java.time.Instant;
import java.time.LocalDate;

public record CustomerResponse(
        Long id,
        String fullName,
        String email,
        String phone,
        String address,
        LocalDate dob,
        Instant createdAt
) {
    public static CustomerResponse from(Customer c) {
        return new CustomerResponse(
                c.getId(),
                c.getFullName(),
                c.getEmail(),
                c.getPhone(),
                c.getAddress(),
                c.getDob(),
                c.getCreatedAt()
        );
    }
}
