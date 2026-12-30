import { Routes } from '@angular/router';
import { Game } from './dizzle/game/game';
import { Home } from './home/home';

export const routes: Routes = [
{
    path: '',
    loadComponent: () =>
      import('./home/home').then(m => m.Home)
  },
  {
    path: 'game/:id',
    loadComponent: () =>
      import('./dizzle/game/game').then(m => m.Game)
  }
];
