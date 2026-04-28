import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { LibraryApiService } from '../services/library-api.service';
import { Book, Loan, Member } from '../models';

@Component({
  selector: 'app-loans',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="card">
      <h2>Borrow Book</h2>
      <form [formGroup]="form" (ngSubmit)="createLoan()">
        <div class="row">
          <select formControlName="bookId">
            <option [ngValue]="null">Select book</option>
            <option *ngFor="let book of books" [ngValue]="book.id">{{ book.title }} ({{ book.availableCopies }} available)</option>
          </select>
          <select formControlName="memberId">
            <option [ngValue]="null">Select member</option>
            <option *ngFor="let member of members" [ngValue]="member.id">{{ member.fullName }}</option>
          </select>
          <input type="date" formControlName="dueDate">
        </div>
        <button [disabled]="form.invalid">Borrow</button>
      </form>
      <p class="error" *ngIf="errorMessage">{{ errorMessage }}</p>
    </div>

    <div class="card">
      <table>
        <thead>
        <tr>
          <th>Book</th>
          <th>Member</th>
          <th>Loan Date</th>
          <th>Due Date</th>
          <th>Status</th>
          <th></th>
        </tr>
        </thead>
        <tbody>
        <tr *ngFor="let loan of loans">
          <td>{{ loan.bookTitle }}</td>
          <td>{{ loan.memberName }}</td>
          <td>{{ loan.loanDate }}</td>
          <td>{{ loan.dueDate }}</td>
          <td><span class="badge" [class.badge-active]="loan.status === 'ACTIVE'" [class.badge-done]="loan.status === 'RETURNED'" [class.badge-overdue]="loan.status === 'OVERDUE'">{{ loan.status }}</span></td>
          <td>
            <button class="secondary" *ngIf="loan.status !== 'RETURNED'" (click)="markReturned(loan.id)">Mark Returned</button>
          </td>
        </tr>
        </tbody>
      </table>
    </div>
  `
})
export class LoansComponent implements OnInit {
  books: Book[] = [];
  members: Member[] = [];
  loans: Loan[] = [];
  errorMessage = '';

  form = this.fb.group({
    bookId: this.fb.control<number | null>(null, Validators.required),
    memberId: this.fb.control<number | null>(null, Validators.required),
    dueDate: this.fb.control<string>('', Validators.required)
  });

  constructor(private readonly api: LibraryApiService, private readonly fb: FormBuilder) {
  }

  ngOnInit(): void {
    this.reloadAll();
  }

  createLoan(): void {
    if (this.form.invalid || this.form.value.bookId == null || this.form.value.memberId == null || !this.form.value.dueDate) {
      return;
    }

    this.api.createLoan({
      bookId: this.form.value.bookId,
      memberId: this.form.value.memberId,
      dueDate: this.form.value.dueDate
    }).subscribe({
      next: () => {
        this.form.reset({ bookId: null, memberId: null, dueDate: '' });
        this.errorMessage = '';
        this.reloadAll();
      },
      error: (err) => this.errorMessage = err.error?.message ?? 'Failed to create loan'
    });
  }

  markReturned(loanId: number): void {
    this.api.returnLoan(loanId).subscribe({
      next: () => {
        this.errorMessage = '';
        this.reloadAll();
      },
      error: (err) => this.errorMessage = err.error?.message ?? 'Failed to return loan'
    });
  }

  private reloadAll(): void {
    this.api.getBooks().subscribe((books) => this.books = books.filter((book) => book.availableCopies > 0));
    this.api.getMembers().subscribe((members) => this.members = members);
    this.api.getLoans().subscribe((loans) => this.loans = loans);
  }
}
