import { Routes } from '@angular/router';
import { BooksComponent } from './features/books.component';
import { MembersComponent } from './features/members.component';
import { LoansComponent } from './features/loans.component';
import { LoginComponent } from './features/login.component';
import { UsersComponent } from './features/users.component';
import { authGuard } from './guards/auth.guard';
import { adminGuard } from './guards/admin.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'loans', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'books',   component: BooksComponent,   canActivate: [adminGuard] },
  { path: 'members', component: MembersComponent, canActivate: [adminGuard] },
  { path: 'loans',   component: LoansComponent,   canActivate: [authGuard] },
  { path: 'users',   component: UsersComponent,   canActivate: [adminGuard] },
  { path: '**', redirectTo: 'loans' }
];
