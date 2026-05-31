import { Component } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="app-layout">
      <nav class="sidebar">
        <div class="logo">🏋🏻‍️ Hercules Gymansio </div>
        <ul class="nav-links">
          <li><a routerLink="/chat" routerLinkActive="active"><span>💬</span> AI Chat</a></li>
          <li><a routerLink="/users" routerLinkActive="active"><span>👥</span> Members</a></li>
          <li><a routerLink="/fees" routerLinkActive="active"><span>💰</span> Fees</a></li>
        </ul>
      </nav>
      <main class="content"><router-outlet></router-outlet></main>
    </div>
  `,
  styles: [`
    .app-layout { display: flex; height: 100vh; background: #0f172a; }
    .sidebar { width: 240px; background: #1e293b; border-right: 1px solid #334155; padding: 1.5rem 0; display: flex; flex-direction: column; }
    .logo { padding: 0 1.5rem 1.5rem; font-size: 1.5rem; font-weight: bold; color: #60a5fa; border-bottom: 1px solid #334155; margin-bottom: 1rem; }
    .nav-links { list-style: none; padding: 0; margin: 0; }
    .nav-links li a { display: flex; align-items: center; gap: 0.75rem; padding: 0.875rem 1.5rem; color: #94a3b8; text-decoration: none; font-size: 0.9375rem; transition: all 0.2s; border-left: 3px solid transparent; }
    .nav-links li a:hover { background: #0f172a; color: #e2e8f0; }
    .nav-links li a.active { background: #0f172a; color: #60a5fa; border-left-color: #2563eb; }
    .content { flex: 1; overflow: auto; padding: 0; }
  `]
})
export class AppComponent {}
