import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { LibraryApiService } from '../services/library-api.service';
import { Book } from '../models';

@Component({
  selector: 'app-books',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="card">
      <h2>Books</h2>
      <form [formGroup]="form" (ngSubmit)="create()">
        <div class="row">
          <input placeholder="Title" formControlName="title">
          <input placeholder="Author" formControlName="author">
          <input placeholder="ISBN" formControlName="isbn">
          <input type="number" min="1" placeholder="Total copies" formControlName="totalCopies">
        </div>
        <button [disabled]="form.invalid">Add Book</button>
      </form>
      <p class="error" *ngIf="errorMessage">{{ errorMessage }}</p>
    </div>

    <div class="card">
      <table>
        <thead>
        <tr>
          <th>Title</th>
          <th>Author</th>
          <th>ISBN</th>
          <th>Available / Total</th>
        </tr>
        </thead>
        <tbody>
        <tr *ngFor="let book of books">
          <td>{{ book.title }}</td>
          <td>{{ book.author }}</td>
          <td>{{ book.isbn }}</td>
          <td>{{ book.availableCopies }} / {{ book.totalCopies }}</td>
        </tr>
        </tbody>
      </table>
    </div>
  `
})
export class BooksComponent implements OnInit {
  books: Book[] = [];
  errorMessage = '';

  form = this.fb.nonNullable.group({
    title: ['', Validators.required],
    author: ['', Validators.required],
    isbn: ['', Validators.required],
    totalCopies: [1, [Validators.required, Validators.min(1)]]
  });

  constructor(private readonly api: LibraryApiService, private readonly fb: FormBuilder) {
  }

  ngOnInit(): void {
    this.loadBooks();
  }

  create(): void {
    if (this.form.invalid) {
      return;
    }
    this.api.createBook(this.form.getRawValue()).subscribe({
      next: () => {
        this.form.reset({ title: '', author: '', isbn: '', totalCopies: 1 });
        this.errorMessage = '';
        this.loadBooks();
      },
      error: (err) => this.errorMessage = err.error?.message ?? 'Failed to create book'
    });
  }

  private loadBooks(): void {
    this.api.getBooks().subscribe({
      next: (books) => this.books = books,
      error: () => this.errorMessage = 'Failed to load books'
    });
  }
}
