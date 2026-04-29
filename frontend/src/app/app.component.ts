import { Component } from '@angular/core';
import { NgIf } from '@angular/common';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Router } from '@angular/router';
import { AuthService } from './services/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, NgIf],
  template: `
    <div class="container">
      <div class="app-header">
        <h1>📚 Library Management</h1>
        <div class="header-actions">
          <button class="btn-icon" (click)="toggleDark()" [title]="dark ? 'Light mode' : 'Dark mode'">
            {{ dark ? '☀️' : '🌙' }}
          </button>
          <button *ngIf="isLoggedIn" class="btn-signout" (click)="signOut()">Sign out</button>
        </div>
      </div>
      <nav class="card nav-bar" *ngIf="isLoggedIn">
        <a *ngIf="isAdmin" routerLink="/books" routerLinkActive="active">📖 Books</a>
        <a *ngIf="isAdmin" routerLink="/members" routerLinkActive="active">👤 Members</a>
        <a routerLink="/loans" routerLinkActive="active">🔁 Loans</a>
      </nav>
      <router-outlet></router-outlet>
    </div>
  `
})
export class AppComponent {
  dark = false;

  constructor(private readonly auth: AuthService, private readonly router: Router) {}

  get isLoggedIn(): boolean {
    return this.auth.isLoggedIn();
  }

  get isAdmin(): boolean {
    return this.auth.isAdmin();
  }

  toggleDark(): void {
    this.dark = !this.dark;
    document.body.classList.toggle('dark', this.dark);
  }

  signOut(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
