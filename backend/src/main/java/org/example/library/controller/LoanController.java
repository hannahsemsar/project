package org.example.library.controller;

import jakarta.validation.Valid;
import org.example.library.dto.LoanCreateRequest;
import org.example.library.dto.LoanResponse;
import org.example.library.service.LoanService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/loans")
public class LoanController {

    private final LoanService loanService;

    public LoanController(LoanService loanService) {
        this.loanService = loanService;
    }

    @GetMapping
    public List<LoanResponse> findAll() {
        return loanService.findAll();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public LoanResponse borrow(@RequestBody @Valid LoanCreateRequest request) {
        return loanService.borrow(request);
    }

    @PostMapping("/{id}/return")
    public LoanResponse markReturned(@PathVariable Long id) {
        return loanService.markReturned(id);
    }
}
