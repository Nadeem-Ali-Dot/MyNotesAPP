import {
  HttpInterceptorFn,
  HttpErrorResponse
} from '@angular/common/http';

import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { environment } from '../../../environments/environment';

export const authInterceptor: HttpInterceptorFn =
  (req, next) => {

    const auth = inject(AuthService);

    const own = req.url.startsWith(
      environment.apiUrl + '/'
    );

    const publicAuth = req.url.startsWith(
      environment.apiUrl + '/auth/'
    );

    const token = auth.session?.token;

    const request = own && !publicAuth && token
      ? req.clone({
          setHeaders: {
            Authorization: `Bearer ${token}`
          }
        })
      : req;

    return next(request).pipe(
      catchError((error: HttpErrorResponse) => {

        if (own && !publicAuth && error.status === 401) {
          auth.logout();
        }

        return throwError(() => error);
      })
    );
  };