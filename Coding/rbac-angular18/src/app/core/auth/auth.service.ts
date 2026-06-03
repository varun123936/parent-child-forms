import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { map, tap } from 'rxjs/operators';
import { Observable } from 'rxjs';

import { AuthSession, LoginRequest, User } from './auth.models';
import { MockAuthApiService } from '../mock/mock-auth-api.service';
import { Permission, Role, ROLE_PERMISSIONS } from './rbac.config';

const STORAGE_KEY = 'rbac.session';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly api = inject(MockAuthApiService);
  private readonly router = inject(Router);
  private readonly sessionSignal = signal<AuthSession | null>(null);

  readonly session = this.sessionSignal.asReadonly();
  readonly user = computed(() => this.sessionSignal()?.user ?? null);
  readonly isAuthenticated = computed(() => !!this.sessionSignal());

  constructor() {
    this.restoreSession();
  }

  login(request: LoginRequest): Observable<User> {
    return this.api.login(request).pipe(
      tap((session) => {
        const resolved = this.resolveSession(session);
        this.sessionSignal.set(resolved);
        this.persistSession(resolved);
      }),
      map((session) => session.user)
    );
  }

  logout(): void {
    this.sessionSignal.set(null);
    localStorage.removeItem(STORAGE_KEY);
    this.router.navigate(['/login']);
  }

  getToken(): string | null {
    return this.sessionSignal()?.token ?? null;
  }

  hasRoles(roles: Role[] = []): boolean {
    if (roles.length === 0) {
      return true;
    }
    const user = this.user();
    if (!user) {
      return false;
    }
    return roles.some((role) => user.roles.includes(role));
  }

  hasPermissions(permissions: Permission[] = [], match: 'any' | 'all' = 'any'): boolean {
    if (permissions.length === 0) {
      return true;
    }
    const user = this.user();
    if (!user) {
      return false;
    }
    const check = (permission: Permission) => user.permissions.includes(permission);
    return match === 'all' ? permissions.every(check) : permissions.some(check);
  }

  private restoreSession(): void {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      return;
    }

    try {
      const session = JSON.parse(stored) as AuthSession;
      if (session.expiresAt && new Date(session.expiresAt) <= new Date()) {
        localStorage.removeItem(STORAGE_KEY);
        return;
      }
      this.sessionSignal.set(session);
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    }
  }

  private persistSession(session: AuthSession): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  }

  private resolveSession(session: AuthSession): AuthSession {
    const user = session.user;
    const rolePermissions = user.roles.flatMap((role) => ROLE_PERMISSIONS[role] ?? []);
    const merged = Array.from(new Set([...rolePermissions, ...user.permissions]));
    return {
      ...session,
      user: {
        ...user,
        permissions: merged
      }
    };
  }
}
