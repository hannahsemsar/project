export interface Book {
  id: number;
  title: string;
  author: string;
  isbn: string;
  totalCopies: number;
  availableCopies: number;
}

export interface Member {
  id: number;
  fullName: string;
  email: string;
  phone: string;
}

export interface Loan {
  id: number;
  bookId: number;
  bookTitle: string;
  memberId: number;
  memberName: string;
  loanDate: string;
  dueDate: string;
  returnedDate: string | null;
  status: 'ACTIVE' | 'RETURNED' | 'OVERDUE';
}

export interface AppUser {
  id: number;
  username: string;
  role: 'ADMIN' | 'USER';
  enabled: boolean;
}

export interface AuthResponse {
  token: string;
  user: AppUser;
}

