package com.ravi.ims.user;

import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserRepository userRepository;

    @GetMapping("/agents")
    @PreAuthorize("hasAnyRole('ADMIN','AGENT')")
    public List<AgentSummary> listAgents() {
        return userRepository.findAll().stream()
                .filter(u -> u.getRole() == Role.AGENT && u.isEnabled())
                .map(u -> new AgentSummary(u.getId(), u.getEmail(), u.getFullName()))
                .toList();
    }

    public record AgentSummary(Long id, String email, String fullName) {}
}
