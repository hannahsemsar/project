package org.example.library.service;

import org.example.library.domain.Book;
import org.example.library.domain.Loan;
import org.example.library.domain.LoanStatus;
import org.example.library.domain.Member;
import org.example.library.dto.LoanCreateRequest;
import org.example.library.dto.LoanResponse;
import org.example.library.exception.BadRequestException;
import org.example.library.exception.NotFoundException;
import org.example.library.repository.BookRepository;
import org.example.library.repository.LoanRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@Transactional
public class LoanService {

    private final LoanRepository loanRepository;
    private final BookService bookService;
    private final MemberService memberService;
    private final BookRepository bookRepository;

    public LoanService(LoanRepository loanRepository, BookService bookService, MemberService memberService, BookRepository bookRepository) {
        this.loanRepository = loanRepository;
        this.bookService = bookService;
        this.memberService = memberService;
        this.bookRepository = bookRepository;
    }

    @Transactional(readOnly = true)
    public List<LoanResponse> findAll() {
        return loanRepository.findAll().stream()
                .map(this::refreshStatusIfOverdue)
                .map(this::toResponse)
                .toList();
    }

    public LoanResponse borrow(LoanCreateRequest request) {
        Book book = bookService.findEntity(request.bookId());
        Member member = memberService.findEntity(request.memberId());

        if (book.getAvailableCopies() < 1) {
            throw new BadRequestException("No available copies for this book");
        }

        Loan loan = new Loan();
        loan.setBook(book);
        loan.setMember(member);
        loan.setLoanDate(LocalDate.now());
        loan.setDueDate(request.dueDate());
        loan.setStatus(LoanStatus.ACTIVE);

        book.setAvailableCopies(book.getAvailableCopies() - 1);
        bookRepository.save(book);

        return toResponse(loanRepository.save(loan));
    }

    public LoanResponse markReturned(Long loanId) {
        Loan loan = loanRepository.findById(loanId)
                .orElseThrow(() -> new NotFoundException("Loan not found"));

        if (loan.getStatus() == LoanStatus.RETURNED) {
            throw new BadRequestException("Loan is already returned");
        }

        loan.setReturnedDate(LocalDate.now());
        loan.setStatus(LoanStatus.RETURNED);

        Book book = loan.getBook();
        book.setAvailableCopies(book.getAvailableCopies() + 1);
        bookRepository.save(book);

        return toResponse(loanRepository.save(loan));
    }

    private Loan refreshStatusIfOverdue(Loan loan) {
        if (loan.getStatus() == LoanStatus.ACTIVE && loan.getDueDate().isBefore(LocalDate.now())) {
            loan.setStatus(LoanStatus.OVERDUE);
            return loanRepository.save(loan);
        }
        return loan;
    }

    private LoanResponse toResponse(Loan loan) {
        return new LoanResponse(
                loan.getId(),
                loan.getBook().getId(),
                loan.getBook().getTitle(),
                loan.getMember().getId(),
                loan.getMember().getFullName(),
                loan.getLoanDate(),
                loan.getDueDate(),
                loan.getReturnedDate(),
                loan.getStatus()
        );
    }
}
