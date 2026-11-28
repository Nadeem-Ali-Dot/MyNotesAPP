import { Component, inject } from '@angular/core';

import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import {
  Router,
  RouterLink
} from '@angular/router';

import { AuthService }
  from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink
  ],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class LoginComponent {

  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  loading = false;
  showPassword = false;
  error = '';

  form = this.fb.nonNullable.group({
    email: ['', [
      Validators.required,
      Validators.email
    ]],

    password: ['', [
      Validators.required
    ]]
  });

  login(): void {

    if (this.form.invalid || this.loading) {
      return;
    }

    this.loading = true;
    this.error = '';

    this.auth.login(this.form.getRawValue())
      .subscribe({
        next: () => {
          this.loading = false;
          this.router.navigate(['/']);
        },

        error: (err) => {
          this.loading = false;

          this.error = err.status === 0
            ? 'Unable to connect to the server.'
            : err.error?.message
              || 'Login failed. Please try again.';
        }
      });
  }
}