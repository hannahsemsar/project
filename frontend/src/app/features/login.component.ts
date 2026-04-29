import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="login-wrapper">
      <div class="login-card card">
        <h1>📚 Library Management</h1>
        <div class="tab-row">
          <button class="tab-btn" [class.active]="mode === 'login'" (click)="mode='login'">Sign In</button>
          <button class="tab-btn" [class.active]="mode === 'register'" (click)="mode='register'">Register</button>
        </div>

        <form [formGroup]="form" (ngSubmit)="submit()">
          <label>Username</label>
          <input formControlName="username" placeholder="Enter username" autocomplete="username">

          <label>Password</label>
          <input type="password" formControlName="password" placeholder="Enter password" autocomplete="current-password">

          <p class="error" *ngIf="errorMessage">{{ errorMessage }}</p>

          <button type="submit" [disabled]="form.invalid || loading">
            {{ loading ? 'Please wait…' : (mode === 'login' ? 'Sign In' : 'Create Account') }}
          </button>
        </form>

        <p class="hint" *ngIf="mode === 'login'">
          Default accounts: <strong>admin / admin123</strong> &nbsp;|&nbsp; <strong>user / user123</strong>
        </p>
      </div>
    </div>
  `,
  styles: [`
    .login-wrapper {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .login-card {
      width: 100%;
      max-width: 380px;
      padding: 32px 28px;
    }
    h1 { font-size: 1.4rem; margin-bottom: 20px; text-align: center; }
    .tab-row {
      display: flex;
      gap: 8px;
      margin-bottom: 20px;
    }
    .tab-btn {
      flex: 1;
      background: var(--surface-muted);
      border: 1px solid var(--line);
      color: var(--text-secondary);
    }
    .tab-btn.active {
      background: #dbeafe;
      color: #1e3a8a;
      border-color: #93c5fd;
    }
    label {
      display: block;
      font-size: 0.85rem;
      font-weight: 600;
      color: var(--text-secondary);
      margin-bottom: 4px;
      margin-top: 14px;
    }
    input {
      width: 100%;
    }
    button[type=submit] {
      width: 100%;
      margin-top: 20px;
      padding: 12px;
    }
    .hint {
      margin-top: 14px;
      font-size: 0.82rem;
      color: var(--text-secondary);
      text-align: center;
    }
  `]
})
export class LoginComponent {
  mode: 'login' | 'register' = 'login';
  loading = false;
  errorMessage = '';

  form = this.fb.nonNullable.group({
    username: ['', Validators.required],
    password: ['', [Validators.required, Validators.minLength(6)]]
  });

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  submit(): void {
    if (this.form.invalid) return;
    this.loading = true;
    this.errorMessage = '';
    const { username, password } = this.form.getRawValue();
    const action$ = this.mode === 'login'
      ? this.authService.login(username, password)
      : this.authService.register(username, password);

    action$.subscribe({
      next: () => {
        const fallback = this.authService.isAdmin() ? '/books' : '/loans';
        const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl') || fallback;
        this.router.navigateByUrl(returnUrl);
      },
      error: (err) => {
        this.errorMessage = err.error?.message ?? 'Authentication failed';
        this.loading = false;
      }
    });
  }
}

