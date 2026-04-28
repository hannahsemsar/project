import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AppUser, Book, Loan, Member } from '../models';

@Injectable({ providedIn: 'root' })
export class LibraryApiService {
  private readonly baseUrl = '/api';

  constructor(private http: HttpClient) {}

  getBooks(): Observable<Book[]> {
    return this.http.get<Book[]>(`${this.baseUrl}/books`);
  }
  createBook(payload: { title: string; author: string; isbn: string; totalCopies: number }): Observable<Book> {
    return this.http.post<Book>(`${this.baseUrl}/books`, payload);
  }

  getMembers(): Observable<Member[]> {
    return this.http.get<Member[]>(`${this.baseUrl}/members`);
  }
  createMember(payload: { fullName: string; email: string; phone: string }): Observable<Member> {
    return this.http.post<Member>(`${this.baseUrl}/members`, payload);
  }

  getLoans(): Observable<Loan[]> {
    return this.http.get<Loan[]>(`${this.baseUrl}/loans`);
  }
  createLoan(payload: { bookId: number; memberId: number; dueDate: string }): Observable<Loan> {
    return this.http.post<Loan>(`${this.baseUrl}/loans`, payload);
  }
  returnLoan(loanId: number): Observable<Loan> {
    return this.http.post<Loan>(`${this.baseUrl}/loans/${loanId}/return`, {});
  }

  // ── User management (admin only) ─────────────────────────────────
  getUsers(): Observable<AppUser[]> {
    return this.http.get<AppUser[]>(`${this.baseUrl}/users`);
  }
  createUser(payload: { username: string; password: string; role: string }): Observable<AppUser> {
    return this.http.post<AppUser>(`${this.baseUrl}/users`, payload);
  }
  deleteUser(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/users/${id}`);
  }
  setUserEnabled(id: number, value: boolean): Observable<AppUser> {
    return this.http.patch<AppUser>(`${this.baseUrl}/users/${id}/enabled?value=${value}`, {});
  }
}
