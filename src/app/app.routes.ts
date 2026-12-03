import { Routes } from '@angular/router';
import { Landing } from './features/landing/landing';
import { Home } from './features/home/home';
import { requireCat } from './core/cat.guard';
import { APP_NAME } from './core/app-config';

export const routes: Routes = [
  { path: '', component: Landing, title: APP_NAME },
  {
    path: 'privacy',
    loadComponent: () => import('./features/privacy/privacy').then((m) => m.Privacy),
    title: 'Privacy Policy',
  },
  {
    path: 'privacy/health',
    loadComponent: () => import('./features/privacy/health-data').then((m) => m.HealthData),
    title: 'Consumer Health Data Privacy Policy',
  },
  {
    path: 'your-data',
    loadComponent: () => import('./features/privacy/your-data').then((m) => m.YourData),
    title: 'Data & backups',
  },
  {
    path: 'get-app',
    loadComponent: () => import('./features/get-app/get-app-page').then((m) => m.GetAppPage),
    title: 'Put orbitr on your home screen',
  },
  {
    path: 'credits',
    loadComponent: () => import('./features/credits/credits').then((m) => m.Credits),
    title: 'Credits',
  },
  {
    path: 'privacy/protect',
    redirectTo: 'your-data',
  },
  { path: 'dashboard', component: Home, canActivate: [requireCat], title: 'Your dashboard' },
  {
    path: 'welcome',
    loadComponent: () => import('./features/welcome/welcome').then((m) => m.Welcome),
    title: 'Welcome',
  },
  {
    path: 'settings',
    canActivate: [requireCat],
    loadComponent: () => import('./features/settings/settings').then((m) => m.Settings),
    title: 'Settings',
  },
  {
    path: 'check-in',
    canActivate: [requireCat],
    loadComponent: () => import('./features/check-in/check-in').then((m) => m.CheckIn),
    title: 'Physical wellbeing',
  },
  {
    path: 'emotional',
    canActivate: [requireCat],
    loadComponent: () => import('./features/emotional/emotional').then((m) => m.Emotional),
    title: 'Emotional wellbeing',
  },
  {
    path: 'notes',
    canActivate: [requireCat],
    loadComponent: () => import('./features/notes/notes').then((m) => m.Notes),
    title: 'Notes for my doctor',
  },
  {
    path: 'visits',
    canActivate: [requireCat],
    loadComponent: () => import('./features/visits/visits').then((m) => m.Visits),
    title: 'Visit history',
  },
  {
    path: 'summary',
    canActivate: [requireCat],
    loadComponent: () => import('./features/summary/summary').then((m) => m.Summary),
    title: 'Summary for my doctor',
  },
  {
    path: 'plan',
    canActivate: [requireCat],
    loadComponent: () => import('./features/plan/plan').then((m) => m.Plan),
    title: 'My plan for rough days',
  },
  {
    path: 'journal',
    canActivate: [requireCat],
    loadComponent: () => import('./features/journal/journal').then((m) => m.Journal),
    title: 'Journal',
  },
  {
    path: 'cycles',
    canActivate: [requireCat],
    loadComponent: () => import('./features/cycles/cycles').then((m) => m.Cycles),
    title: 'Cycle tracker',
  },
  {
    path: 'recovery',
    canActivate: [requireCat],
    loadComponent: () => import('./features/recovery/recovery').then((m) => m.Recovery),
    title: 'Recovery log',
  },
  {
    path: 'custom',
    canActivate: [requireCat],
    loadComponent: () => import('./features/custom/custom').then((m) => m.Custom),
    title: 'Write your own',
  },
  {
    path: 'medications',
    canActivate: [requireCat],
    loadComponent: () => import('./features/medications/medications').then((m) => m.Medications),
    title: 'My medications',
  },
  {
    path: 'sleep',
    canActivate: [requireCat],
    loadComponent: () => import('./features/sleep/sleep').then((m) => m.Sleep),
    title: 'Sleep log',
  },
  {
    path: 'support',
    canActivate: [requireCat],
    loadComponent: () => import('./features/support/support').then((m) => m.Support),
    title: 'How to support me',
  },
  { path: '**', redirectTo: '' },
];
