import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AppLock } from './app-lock';
import { CatStore } from './cat-store';

export const requireCat: CanActivateFn = () => {
  const cat = inject(CatStore);
  const lock = inject(AppLock);
  const router = inject(Router);
  return cat.chosen() && lock.asked() ? true : router.parseUrl('/welcome');
};
