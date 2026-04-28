import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="container">
      <div class="app-header">
        <h1>📚 Library Management</h1>
        <button class="btn-icon" (click)="toggleDark()" [title]="dark ? 'Light mode' : 'Dark mode'">
          {{ dark ? '☀️' : '🌙' }}
        </button>
      </div>
      <nav class="card nav-bar">
        <a routerLink="/books" routerLinkActive="active">📖 Books</a>
        <a routerLink="/members" routerLinkActive="active">👤 Members</a>
        <a routerLink="/loans" routerLinkActive="active">🔁 Loans</a>
      </nav>
      <router-outlet></router-outlet>
    </div>
  `
})
export class AppComponent {
  dark = false;

  toggleDark(): void {
    this.dark = !this.dark;
    document.body.classList.toggle('dark', this.dark);
  }
}
