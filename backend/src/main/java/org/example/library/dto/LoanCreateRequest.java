package org.example.library.dto;

import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;

public record LoanCreateRequest(
        @NotNull Long bookId,
        @NotNull Long memberId,
        @NotNull @Future LocalDate dueDate
) {
}
