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
        title: 'Loja',
        loadComponent: () =>
          import('./components/homepage/homepage.component').then(
            (modulo) => modulo.HomepageComponent,
          ),
      },
      {
        path: 'produto/:slug',
        loadComponent: () =>
          import('./components/pagina-produto/pagina-produto.component').then(
            (modulo) => modulo.PaginaProdutoComponent,
          ),
      },
      {
        path: 'loja',
        loadComponent: () =>
          import('./components/pagina-listagem/pagina-listagem.component').then(
            (modulo) => modulo.PaginaListagemComponent,
          ),
      },
      {
        path: 'marcas',
        title: 'Marcas | Loja',
        loadComponent: () =>
          import('./components/pagina-marcas/pagina-marcas.component').then(
            (modulo) => modulo.PaginaMarcasComponent,
          ),
      },
      {
        path: '**',
        loadComponent: () =>
          import('./components/nao-encontrado/nao-encontrado.component').then(
            (modulo) => modulo.NaoEncontradoComponent,
          ),
      },
    ],
  },
];
