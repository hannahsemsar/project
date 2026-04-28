import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { LibraryApiService } from '../services/library-api.service';
import { AppUser } from '../models';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="card">
      <h2>👑 User Management</h2>
      <form [formGroup]="form" (ngSubmit)="create()">
        <div class="row">
          <input placeholder="Username" formControlName="username" autocomplete="off">
          <input type="password" placeholder="Password (min 6 chars)" formControlName="password" autocomplete="new-password">
          <select formControlName="role">
            <option value="USER">USER</option>
            <option value="ADMIN">ADMIN</option>
          </select>
        </div>
        <button [disabled]="form.invalid">Add User</button>
      </form>
      <p class="error" *ngIf="errorMessage">{{ errorMessage }}</p>
    </div>

    <div class="card">
      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>Username</th>
            <th>Role</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let u of users">
            <td>{{ u.id }}</td>
            <td>{{ u.username }}</td>
            <td>
              <span class="badge" [class.badge-admin]="u.role === 'ADMIN'" [class.badge-user]="u.role === 'USER'">
                {{ u.role }}
              </span>
            </td>
            <td>
              <span class="badge" [class.badge-done]="u.enabled" [class.badge-overdue]="!u.enabled">
                {{ u.enabled ? 'Active' : 'Disabled' }}
              </span>
            </td>
            <td class="action-cell">
              <button class="secondary btn-sm" (click)="toggleEnabled(u)">
                {{ u.enabled ? 'Disable' : 'Enable' }}
              </button>
              <button class="danger btn-sm" (click)="delete(u.id)">Delete</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  `,
  styles: [`
    .action-cell { display: flex; gap: 6px; }
    .btn-sm { padding: 5px 10px; font-size: 0.82rem; }
    .badge-admin { background: #f3e8ff; color: #6b21a8; }
    .badge-user  { background: #dbeafe; color: #1d4ed8; }
    .danger { background: #fff; border-color: #fca5a5; color: #b91c1c; }
    .danger:hover:not(:disabled) { background: #fef2f2; border-color: #ef4444; }
  `]
})
export class UsersComponent implements OnInit {
  users: AppUser[] = [];
  errorMessage = '';

  form = this.fb.nonNullable.group({
    username: ['', Validators.required],
    password: ['', [Validators.required, Validators.minLength(6)]],
    role: ['USER', Validators.required]
  });

  constructor(private api: LibraryApiService, private fb: FormBuilder) {}

  ngOnInit(): void { this.load(); }

  load(): void {
    this.api.getUsers().subscribe({
      next: (users) => this.users = users,
      error: () => this.errorMessage = 'Failed to load users'
    });
  }

  create(): void {
    if (this.form.invalid) return;
    this.api.createUser(this.form.getRawValue()).subscribe({
      next: () => {
        this.form.reset({ username: '', password: '', role: 'USER' });
        this.errorMessage = '';
        this.load();
      },
      error: (err) => this.errorMessage = err.error?.message ?? 'Failed to create user'
    });
  }

  delete(id: number): void {
    if (!confirm('Delete this user?')) return;
    this.api.deleteUser(id).subscribe({
      next: () => this.load(),
      error: (err) => this.errorMessage = err.error?.message ?? 'Failed to delete user'
    });
  }

  toggleEnabled(u: AppUser): void {
    this.api.setUserEnabled(u.id, !u.enabled).subscribe({
      next: () => this.load(),
      error: (err) => this.errorMessage = err.error?.message ?? 'Failed to update user'
    });
  }
}

