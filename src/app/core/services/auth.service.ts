import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthResponse } from '../models/models';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private http = inject(HttpClient);
  private router = inject(Router);
  private key = 'notes.session';

  get session(): AuthResponse | null {
    try {
      const session = JSON.parse(
        sessionStorage.getItem(this.key) || 'null'
      ) as AuthResponse | null;

      return session &&
        Date.parse(session.expiresAt) > Date.now()
        ? session : null;

    } catch {
      return null;
    }
  }

  register(body: {
    fullName: string;
    email: string;
    password: string;
  }) {
    return this.http.post(
      `${environment.apiUrl}/auth/register`,
      body
    );
  }

  login(body: {
    email: string;
    password: string;
  }) {
    return this.http.post<AuthResponse>(
      `${environment.apiUrl}/auth/login`,
      body
    ).pipe(
      tap(session => {
        sessionStorage.setItem(
          this.key,
          JSON.stringify(session)
        );
      })
    );
  }

  logout() {
    sessionStorage.removeItem(this.key);
    void this.router.navigate(['/login']);
  }
}