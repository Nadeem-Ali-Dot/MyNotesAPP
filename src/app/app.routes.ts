import { Routes } from '@angular/router';

import { authGuard } from './core/guards/auth.guard-guard';

import { LoginComponent }
  from './pages/login/login';

import { RegisterComponent }
  from './pages/register/register';

import { DashboardComponent }
  from './pages/dashboard/dashboard';

export const routes: Routes = [
  {
    path: 'login',
    component: LoginComponent
  },
  {
    path: 'register',
    component: RegisterComponent
  },
  {
    path: '',
    component: DashboardComponent,
    canActivate: [authGuard]
  },
  {
    path: '**',
    redirectTo: ''
  }
];