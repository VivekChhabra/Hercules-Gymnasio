import { Routes } from '@angular/router';
import { ChatComponent } from './components/chat/chat.component';
import { UsersComponent } from './components/users/users.component';
import { FeesComponent } from './components/fees/fees.component';

export const routes: Routes = [
  { path: '', redirectTo: '/chat', pathMatch: 'full' },
  { path: 'chat', component: ChatComponent },
  { path: 'users', component: UsersComponent },
  { path: 'fees', component: FeesComponent },
  { path: '**', redirectTo: '/chat' }
];
