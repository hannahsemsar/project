import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { LibraryApiService } from '../services/library-api.service';
import { Member } from '../models';

@Component({
  selector: 'app-members',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="card">
      <h2>Members</h2>
      <form [formGroup]="form" (ngSubmit)="create()">
        <div class="row">
          <input placeholder="Full name" formControlName="fullName">
          <input placeholder="Email" formControlName="email">
          <input placeholder="Phone" formControlName="phone">
        </div>
        <button [disabled]="form.invalid">Add Member</button>
      </form>
      <p class="error" *ngIf="errorMessage">{{ errorMessage }}</p>
    </div>

    <div class="card">
      <table>
        <thead>
        <tr>
          <th>Name</th>
          <th>Email</th>
          <th>Phone</th>
        </tr>
        </thead>
        <tbody>
        <tr *ngFor="let member of members">
          <td>{{ member.fullName }}</td>
          <td>{{ member.email }}</td>
          <td>{{ member.phone }}</td>
        </tr>
        </tbody>
      </table>
    </div>
  `
})
export class MembersComponent implements OnInit {
  members: Member[] = [];
  errorMessage = '';

  form = this.fb.nonNullable.group({
    fullName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', Validators.required]
  });

  constructor(private readonly api: LibraryApiService, private readonly fb: FormBuilder) {
  }

  ngOnInit(): void {
    this.loadMembers();
  }

  create(): void {
    if (this.form.invalid) {
      return;
    }
    this.api.createMember(this.form.getRawValue()).subscribe({
      next: () => {
        this.form.reset({ fullName: '', email: '', phone: '' });
        this.errorMessage = '';
        this.loadMembers();
      },
      error: (err) => this.errorMessage = err.error?.message ?? 'Failed to create member'
    });
  }

  private loadMembers(): void {
    this.api.getMembers().subscribe({
      next: (members) => this.members = members,
      error: () => this.errorMessage = 'Failed to load members'
    });
  }
}
