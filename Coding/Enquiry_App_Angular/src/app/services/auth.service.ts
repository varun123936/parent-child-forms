import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, map, Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { ApiEnvelope, AuthUser, LoginResponseData } from '../models/enquiry.models';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly userStorageKey = 'enquiry-app-user';
  private readonly tokenStorageKey = 'enquiry-app-token';
  private readonly loginUrl = `${environment.apiBaseUrl}/api/auth/login`;

  private readonly currentUserSubject = new BehaviorSubject<AuthUser | null>(this.getStoredUser());
  readonly currentUser$ = this.currentUserSubject.asObservable();

  constructor(private readonly http: HttpClient) {}

  login(email: string, password: string): Observable<AuthUser> {
    const payload = {
      email: email.trim(),
      password
    };

    return this.http.post<ApiEnvelope<LoginResponseData>>(this.loginUrl, payload).pipe(
      map((response) => {
        if (!response || !response.data || !response.data.user || !response.data.token) {
          throw new Error('Invalid login response from server.');
        }

        this.persistAuth(response.data.user, response.data.token);
        return response.data.user;
      }),
      tap((user) => {
        this.currentUserSubject.next(user);
      })
    );
  }

  logout(): void {
    this.persistAuth(null, null);
    this.currentUserSubject.next(null);
  }

  isLoggedIn(): boolean {
    return this.currentUserSubject.value !== null && !!this.getToken();
  }

  hasRole(...roles: Array<'admin' | 'agent'>): boolean {
    const user = this.currentUserSubject.value;
    if (!user) {
      return false;
    }
    return roles.includes(user.role);
  }

  get currentUser(): AuthUser | null {
    return this.currentUserSubject.value;
  }

  getToken(): string | null {
    if (!this.canUseStorage()) {
      return null;
    }
    return localStorage.getItem(this.tokenStorageKey);
  }

  private getStoredUser(): AuthUser | null {
    if (!this.canUseStorage()) {
      return null;
    }

    const token = localStorage.getItem(this.tokenStorageKey);
    if (!token) {
      localStorage.removeItem(this.userStorageKey);
      return null;
    }

    const raw = localStorage.getItem(this.userStorageKey);
    if (!raw) {
      return null;
    }

    try {
      return JSON.parse(raw) as AuthUser;
    } catch {
      localStorage.removeItem(this.userStorageKey);
      return null;
    }
  }

  private persistAuth(user: AuthUser | null, token: string | null): void {
    if (!this.canUseStorage()) {
      return;
    }

    if (user && token) {
      localStorage.setItem(this.userStorageKey, JSON.stringify(user));
      localStorage.setItem(this.tokenStorageKey, token);
      return;
    }

    localStorage.removeItem(this.userStorageKey);
    localStorage.removeItem(this.tokenStorageKey);
  }

  private canUseStorage(): boolean {
    return typeof window !== 'undefined' && typeof localStorage !== 'undefined';
  }
}
