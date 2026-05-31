import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UserService, User, UserDto } from '../../services/user.service';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="users-container">
      <div class="header">
        <h2>👥 Members</h2>
        <button class="btn-primary" (click)="showAddForm = !showAddForm">
          {{ showAddForm ? 'Cancel' : '+ Add Member' }}
        </button>
      </div>

      @if (showAddForm) {
        <div class="form-card">
          <h3>Add New Member</h3>
          <form (ngSubmit)="addUser()">
            <div class="form-group">
              <label>Name</label>
              <input type="text" [(ngModel)]="newUser.name" name="name" required placeholder="John Doe">
            </div>
            <div class="form-group">
              <label>Email</label>
              <input type="email" [(ngModel)]="newUser.email" name="email" required placeholder="john@example.com">
            </div>
            <div class="form-group">
              <label>Phone</label>
              <input type="tel" [(ngModel)]="newUser.phone" name="phone" required placeholder="+1 234 567 890">
            </div>
            <button type="submit" class="btn-primary" [disabled]="isAdding()">
              {{ isAdding() ? 'Adding...' : 'Add Member' }}
            </button>
          </form>
          @if (error()) {
            <div class="error">{{ error() }}</div>
          }
        </div>
      }

      <div class="users-list">
        @for (user of users(); track user.id) {
          <div class="user-card" [class.inactive]="!user.isActive">
            <div class="user-info">
              <div class="avatar">{{ user.name.charAt(0).toUpperCase() }}</div>
              <div class="details">
                <h4>{{ user.name }}</h4>
                <p>📧 {{ user.email }}</p>
                <p>📱 {{ user.phone }}</p>
                <span class="badge" [class.active]="user.isActive">
                  {{ user.isActive ? 'Active' : 'Inactive' }}
                </span>
              </div>
            </div>
            @if (user.isActive) {
              <button class="btn-danger" (click)="deactivateUser(user.id)">Deactivate</button>
            }
          </div>
        } @empty {
          <div class="empty">No members found</div>
        }
      </div>
    </div>
  `,
  styles: [`
    .users-container { padding: 1.5rem; }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1.5rem;
    }
    .header h2 { margin: 0; color: #e2e8f0; }
    .btn-primary {
      padding: 0.625rem 1.25rem;
      background: #2563eb;
      color: white;
      border: none;
      border-radius: 8px;
      cursor: pointer;
      font-size: 0.875rem;
    }
    .btn-primary:hover { background: #1d4ed8; }
    .btn-primary:disabled { opacity: 0.6; }
    .btn-danger {
      padding: 0.5rem 1rem;
      background: #dc2626;
      color: white;
      border: none;
      border-radius: 6px;
      cursor: pointer;
      font-size: 0.75rem;
    }
    .form-card {
      background: #1e293b;
      padding: 1.5rem;
      border-radius: 12px;
      margin-bottom: 1.5rem;
      border: 1px solid #334155;
    }
    .form-card h3 { margin-top: 0; color: #60a5fa; }
    .form-group { margin-bottom: 1rem; }
    .form-group label {
      display: block;
      margin-bottom: 0.375rem;
      color: #94a3b8;
      font-size: 0.875rem;
    }
    .form-group input {
      width: 100%;
      padding: 0.625rem;
      border: 1px solid #334155;
      border-radius: 8px;
      background: #0f172a;
      color: #e2e8f0;
      box-sizing: border-box;
    }
    .error {
      color: #f87171;
      margin-top: 0.75rem;
      font-size: 0.875rem;
    }
    .users-list { display: flex; flex-direction: column; gap: 0.75rem; }
    .user-card {
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: #1e293b;
      padding: 1rem 1.25rem;
      border-radius: 10px;
      border: 1px solid #334155;
    }
    .user-card.inactive { opacity: 0.5; }
    .user-info { display: flex; gap: 1rem; align-items: center; }
    .avatar {
      width: 44px;
      height: 44px;
      border-radius: 50%;
      background: #2563eb;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-weight: bold;
      font-size: 1.1rem;
    }
    .details h4 { margin: 0 0 0.25rem; color: #e2e8f0; }
    .details p { margin: 0.125rem 0; color: #94a3b8; font-size: 0.8125rem; }
    .badge {
      display: inline-block;
      padding: 0.25rem 0.625rem;
      background: #334155;
      border-radius: 999px;
      font-size: 0.6875rem;
      color: #94a3b8;
      margin-top: 0.375rem;
    }
    .badge.active { background: #166534; color: #86efac; }
    .empty { text-align: center; color: #64748b; padding: 3rem; }
  `]
})
export class UsersComponent {  // ✅ FIXED: was FeesComponent
  users = signal<User[]>([]);
  showAddForm = false;
  newUser: UserDto = { name: '', email: '', phone: '' };
  isAdding = signal(false);
  error = signal<string | null>(null);

  constructor(private userService: UserService) {
    this.loadUsers();
  }

  loadUsers() {
    this.userService.getAllUsers().subscribe({
      next: (users: any) => this.users.set(users),
      error: (err: any) => console.error('Failed to load users', err)
    });
  }

  addUser() {
    this.isAdding.set(true);
    this.error.set(null);

    this.userService.addUser(this.newUser).subscribe({
      next: () => {
        this.newUser = { name: '', email: '', phone: '' };
        this.showAddForm = false;
        this.isAdding.set(false);
        this.loadUsers();
      },
      error: (err: any) => {
        this.error.set(err.error?.error || 'Failed to add user');
        this.isAdding.set(false);
      }
    });
  }

  deactivateUser(id: number) {
    if (!confirm('Are you sure you want to deactivate this member?')) return;

    this.userService.deactivateUser(id).subscribe({
      next: () => this.loadUsers(),
      error: (err: any) => console.error('Failed to deactivate', err)
    });
  }
}
