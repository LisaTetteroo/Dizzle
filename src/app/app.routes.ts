import { Routes } from '@angular/router';
import { Game } from './game/game';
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
      import('./game/game').then(m => m.Game)
  }
];