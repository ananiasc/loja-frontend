import { Routes } from '@angular/router';
import { LayoutComponent } from './components/layout/layout.component';

export const routes: Routes = [
  {
    path: '',
    component: LayoutComponent,
    children: [
      {
        path: '',
        pathMatch: 'full',
        loadComponent: () =>
          import('./components/homepage/homepage.component').then(
            (modulo) => modulo.HomepageComponent,
          ),
      },
    ],
  },
];
