import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface User {
  id: number;
  name: string;
  email: string;
  phone: string;
  joinedDate: string;
  isActive: boolean;
}

export interface UserDto {
  name: string;
  email: string;
  phone: string;
}

export interface FeeStatus {
  userId: number;
  userName: string;
  email: string;
  phone: string;
  feeMonth: string;
  amount: number;
  isPaid: boolean;
  reminderSent: boolean;
  status: string;
}

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private apiUrl = '/api';

  constructor(private http: HttpClient) {}

  addUser(user: UserDto): Observable<User> {
    return this.http.post<User>(`${this.apiUrl}/users`, user);
  }

  getAllUsers(): Observable<User[]> {
    return this.http.get<User[]>(`${this.apiUrl}/users`);
  }

  deactivateUser(id: number): Observable<any> {
    return this.http.put(`${this.apiUrl}/users/${id}/deactivate`, {});
  }

  getAllFeeStatus(): Observable<FeeStatus[]> {
    return this.http.get<FeeStatus[]>(`${this.apiUrl}/fees/status`);
  }

  getPendingFees(): Observable<FeeStatus[]> {
    return this.http.get<FeeStatus[]>(`${this.apiUrl}/fees/pending`);
  }

  getOverdueFees(): Observable<FeeStatus[]> {
    return this.http.get<FeeStatus[]>(`${this.apiUrl}/fees/overdue`);
  }

  sendReminders(): Observable<any> {
    return this.http.post(`${this.apiUrl}/reminders/send`, {});
  }
}
