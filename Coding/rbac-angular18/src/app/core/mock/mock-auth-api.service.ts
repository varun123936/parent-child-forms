import { Injectable } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { delay } from 'rxjs/operators';

import { AuthSession, LoginRequest, User } from '../auth/auth.models';
import { DEFAULT_PASSWORD, MOCK_USERS } from './mock-users';

@Injectable({ providedIn: 'root' })
export class MockAuthApiService {
  login(request: LoginRequest): Observable<AuthSession> {
    const user = MOCK_USERS.find((candidate) => candidate.username === request.username);

    if (!user || request.password !== DEFAULT_PASSWORD) {
      return throwError(() => new Error('Invalid username or password.')).pipe(delay(350));
    }

    const issuedAt = new Date();
    const expiresAt = new Date(issuedAt.getTime() + 1000 * 60 * 60 * 8);
    const tokenPayload = {
      sub: user.id,
      username: user.username,
      roles: user.roles,
      exp: Math.floor(expiresAt.getTime() / 1000)
    };

    const session: AuthSession = {
      user: cloneUser(user),
      token: btoa(JSON.stringify(tokenPayload)),
      issuedAt: issuedAt.toISOString(),
      expiresAt: expiresAt.toISOString()
    };

    return of(session).pipe(delay(450));
  }
}

function cloneUser(user: User): User {
  return {
    ...user,
    roles: [...user.roles],
    permissions: [...user.permissions]
  };
}
