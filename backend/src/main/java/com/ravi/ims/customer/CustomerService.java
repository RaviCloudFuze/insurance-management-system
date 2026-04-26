package com.ravi.ims.customer;

import com.ravi.ims.common.exception.NotFoundException;
import com.ravi.ims.customer.dto.CustomerRequest;
import com.ravi.ims.customer.dto.CustomerResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class CustomerService {

    private final CustomerRepository repository;

    @Transactional(readOnly = true)
    public Page<CustomerResponse> search(String q, Pageable pageable) {
        String query = (q == null || q.isBlank()) ? null : q.trim();
        return repository.search(query, pageable).map(CustomerResponse::from);
    }

    @Transactional(readOnly = true)
    public CustomerResponse get(Long id) {
        return CustomerResponse.from(find(id));
    }

    public CustomerResponse create(CustomerRequest req) {
        Customer c = Customer.builder()
                .fullName(req.fullName())
                .email(req.email())
                .phone(req.phone())
                .address(req.address())
                .dob(req.dob())
                .build();
        return CustomerResponse.from(repository.save(c));
    }

    public CustomerResponse update(Long id, CustomerRequest req) {
        Customer c = find(id);
        c.setFullName(req.fullName());
        c.setEmail(req.email());
        c.setPhone(req.phone());
        c.setAddress(req.address());
        c.setDob(req.dob());
        return CustomerResponse.from(c);
    }

    public void delete(Long id) {
        Customer c = find(id);
        repository.delete(c);
    }

    Customer find(Long id) {
        return repository.findById(id).orElseThrow(() -> new NotFoundException("Customer", id));
    }
}
