import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UserService, FeeStatus } from '../../services/user.service';

@Component({
  selector: 'app-fees',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="fees-container">
      <div class="header">
        <h2>💰 Monthly Fees</h2>
        <button class="btn-remind" (click)="sendReminders()" [disabled]="isSendingReminders()">
          {{ isSendingReminders() ? 'Sending...' : '🔔 Send Reminders' }}
        </button>
      </div>

      <div class="stats">
        <div class="stat-card pending">
          <span class="number">{{ pendingCount() }}</span>
          <span class="label">Pending</span>
        </div>
        <div class="stat-card overdue">
          <span class="number">{{ overdueCount() }}</span>
          <span class="label">Overdue</span>
        </div>
        <div class="stat-card paid">
          <span class="number">{{ paidCount() }}</span>
          <span class="label">Paid</span>
        </div>
      </div>

      <div class="tabs">
        <button [class.active]="activeTab() === 'all'" (click)="activeTab.set('all')">All</button>
        <button [class.active]="activeTab() === 'pending'" (click)="activeTab.set('pending')">Pending</button>
        <button [class.active]="activeTab() === 'overdue'" (click)="activeTab.set('overdue')">Overdue</button>
      </div>

      <div class="fees-list">
        @for (fee of filteredFees(); track fee.userId + fee.feeMonth) {
          <div class="fee-card" [class]="fee.status.toLowerCase()">
            <div class="fee-info">
              <h4>{{ fee.userName }}</h4>
              <p>📧 {{ fee.email }} | 📱 {{ fee.phone }}</p>
              <div class="fee-details">
                <span class="month">{{ fee.feeMonth | date:'MMMM yyyy' }}</span>
                <span class="amount">\${{ fee.amount }}</span>  <!-- ✅ ESCAPED $ -->
                <span class="status-badge" [class]="fee.status.toLowerCase()">
                  {{ fee.status }}
                </span>
              </div>
            </div>
          </div>
        } @empty {
          <div class="empty">No fee records found</div>
        }
      </div>
    </div>
  `,
  styles: [`
    .fees-container { padding: 1.5rem; }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1.5rem;
    }
    .header h2 { margin: 0; color: #e2e8f0; }
    .btn-remind {
      padding: 0.625rem 1.25rem;
      background: #f59e0b;
      color: #0f172a;
      border: none;
      border-radius: 8px;
      cursor: pointer;
      font-weight: 600;
      font-size: 0.875rem;
    }
    .btn-remind:hover { background: #d97706; }
    .btn-remind:disabled { opacity: 0.6; }
    .stats {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 1rem;
      margin-bottom: 1.5rem;
    }
    .stat-card {
      padding: 1.25rem;
      border-radius: 12px;
      text-align: center;
    }
    .stat-card.pending { background: #451a03; }
    .stat-card.overdue { background: #450a0a; }
    .stat-card.paid { background: #052e16; }
    .number {
      display: block;
      font-size: 2rem;
      font-weight: bold;
      color: white;
    }
    .label {
      font-size: 0.875rem;
      color: #94a3b8;
    }
    .tabs {
      display: flex;
      gap: 0.5rem;
      margin-bottom: 1rem;
      border-bottom: 1px solid #334155;
      padding-bottom: 0.5rem;
    }
    .tabs button {
      padding: 0.5rem 1rem;
      background: transparent;
      border: none;
      color: #94a3b8;
      cursor: pointer;
      border-radius: 6px;
      font-size: 0.875rem;
    }
    .tabs button.active {
      background: #2563eb;
      color: white;
    }
    .fees-list { display: flex; flex-direction: column; gap: 0.75rem; }
    .fee-card {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 1rem 1.25rem;
      border-radius: 10px;
      border: 1px solid #334155;
      background: #1e293b;
    }
    .fee-card.paid { border-left: 4px solid #22c55e; }
    .fee-card.pending { border-left: 4px solid #f59e0b; }
    .fee-card.overdue { border-left: 4px solid #ef4444; }
    .fee-info h4 { margin: 0 0 0.25rem; color: #e2e8f0; }
    .fee-info p { margin: 0 0 0.5rem; color: #94a3b8; font-size: 0.8125rem; }
    .fee-details {
      display: flex;
      gap: 0.75rem;
      align-items: center;
    }
    .month, .amount {
      font-size: 0.875rem;
      color: #cbd5e1;
    }
    .amount { font-weight: 600; color: #60a5fa; }
    .status-badge {
      padding: 0.25rem 0.625rem;
      border-radius: 999px;
      font-size: 0.6875rem;
      font-weight: 600;
      text-transform: uppercase;
    }
    .status-badge.paid { background: #166534; color: #86efac; }
    .status-badge.pending { background: #78350f; color: #fcd34d; }
    .status-badge.overdue { background: #7f1d1d; color: #fca5a5; }
    .empty { text-align: center; color: #64748b; padding: 3rem; }
  `]
})
export class FeesComponent {
  fees = signal<FeeStatus[]>([]);
  activeTab = signal<'all' | 'pending' | 'overdue'>('all');
  isSendingReminders = signal(false);

  pendingCount = computed(() => this.fees().filter(f => f.status === 'PENDING').length);
  overdueCount = computed(() => this.fees().filter(f => f.status === 'OVERDUE').length);
  paidCount = computed(() => this.fees().filter(f => f.status === 'PAID').length);

  filteredFees = computed(() => {
    const tab = this.activeTab();
    if (tab === 'all') return this.fees();
    return this.fees().filter(f => f.status.toLowerCase() === tab);
  });

  constructor(private userService: UserService) {
    this.loadFees();
  }

  loadFees() {
    this.userService.getAllFeeStatus().subscribe({
      next: (fees: any) => this.fees.set(fees),
      error: (err: any) => console.error('Failed to load fees', err)
    });
  }

  sendReminders() {
    this.isSendingReminders.set(true);
    this.userService.sendReminders().subscribe({
      next: (result: any) => {
        alert(`Reminders sent to ${result.remindersSent} members!`);
        this.isSendingReminders.set(false);
        this.loadFees();
      },
      error: (err: any) => {
        alert('Failed to send reminders');
        this.isSendingReminders.set(false);
      }
    });
  }
}
