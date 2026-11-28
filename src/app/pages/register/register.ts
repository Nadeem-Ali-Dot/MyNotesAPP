import { Component, inject } from '@angular/core';

import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators
} from '@angular/forms';

import {
  Router,
  RouterLink
} from '@angular/router';

import { finalize } from 'rxjs';

import { AuthService }
  from '../../core/services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink
  ],
  templateUrl: './register.html',
  styleUrl: './register.css'
})
export class RegisterComponent {

  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  loading = false;
  showPassword = false;
  showConfirmPassword = false;
  error = '';

  form = this.fb.nonNullable.group({

    fullName: ['', [
      Validators.required,
      Validators.maxLength(100),
      Validators.pattern(/\S/)
    ]],

    email: ['', [
      Validators.required,
      Validators.email
    ]],

    password: ['', [
      Validators.required,
      Validators.minLength(8),
      Validators.pattern(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^a-zA-Z0-9]).+$/
      )
    ]],

    confirmPassword: ['', [
      Validators.required
    ]]

  }, {
    validators: this.passwordMatchValidator
  });

  // Confirm password validation
  passwordMatchValidator(
    control: AbstractControl
  ): ValidationErrors | null {

    const password = control.get('password')?.value;

    const confirmPassword =
      control.get('confirmPassword')?.value;

    return password === confirmPassword
      ? null
      : { passwordMismatch: true };
  }

  // Password strength
  get passwordStrength(): number {

    const password = this.form.controls.password.value;

    let strength = 0;

    if (password.length >= 8) strength++;

    if (/[A-Z]/.test(password)) strength++;

    if (/[a-z]/.test(password)) strength++;

    if (/[0-9]/.test(password)) strength++;

    if (/[^a-zA-Z0-9]/.test(password)) strength++;

    return strength;
  }

  get strengthColor(): string {

    if (this.passwordStrength <= 2)
      return '#dc2626';

    if (this.passwordStrength <= 4)
      return '#f59e0b';

    return '#245c49';
  }

  // Register user
  register(): void {

    if (this.form.invalid || this.loading) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.error = '';

    const { fullName, email, password } =
      this.form.getRawValue();

    const request = {
      fullName: fullName.trim(),
      email: email.trim(),
      password
    };

    this.auth.register(request)
      .pipe(
        finalize(() => this.loading = false)
      )
      .subscribe({

        next: () => {

          this.router.navigate(['/login'], {
            queryParams: {
              registered: true
            }
          });

        },

        error: (err) => {

          if (err.status === 0) {

            this.error =
              'Unable to connect to the server.';

          } else if (Array.isArray(err.error?.errors)) {

            this.error = err.error.errors.join(' ');

          } else if (err.error?.errors) {

            this.error = Object.values(
              err.error.errors
            ).flat().join(' ');

          } else {

            this.error = err.error?.message
              || 'Registration failed. Please try again.';

          }
        }
      });
  }
}