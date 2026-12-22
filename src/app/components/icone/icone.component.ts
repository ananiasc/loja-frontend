import { Component, computed, input } from '@angular/core';

const TRACOS = {
  fechar: 'M5 5l14 14M19 5L5 19',
  menu: 'M3 5.5h18M3 12h18M3 18.5h18',
  seta: 'M6 9.5l6 6 6-6',
  busca: 'M10.8 18.6a7.8 7.8 0 1 0 0-15.6 7.8 7.8 0 0 0 0 15.6zM16.4 16.4L21.5 21.5',
  carrinho:
    'M1.5 3.5h2.8l3 12.8h11.2l2.6-9.8H5M8.8 20.3a.6.6 0 1 0 0 1.2.6.6 0 0 0 0-1.2zM17.3 20.3a.6.6 0 1 0 0 1.2.6.6 0 0 0 0-1.2z',
  conta:
    'M12 21.5a9.5 9.5 0 1 0 0-19 9.5 9.5 0 0 0 0 19zM12 14a3.8 3.8 0 1 0 0-7.6 3.8 3.8 0 0 0 0 7.6zM5.8 19a6.8 6.8 0 0 1 12.4 0',
  email: 'M3 5h18v14H3zM3 5.5l9 8 9-8M3.5 18.5l6.5-6.5M20.5 18.5L14 12',
  anterior: 'M21 12H3.5M10.5 4.8L3.3 12l7.2 7.2',
  proximo: 'M3 12h17.5M13.5 4.8l7.2 7.2-7.2 7.2',
  avancar: 'M9.5 6l6 6-6 6',
  menos: 'M4.5 12h15',
  mais: 'M12 4.5v15M4.5 12h15',
  filtro:
    'M3 6h9M17 6h4M3 12h3M11 12h10M3 18h10M18 18h3M14.5 8.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM8.5 14.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM15.5 20.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  marcado: 'M5.5 12.5l4.2 4.2 8.8-9.4',
} as const;

export type NomeIcone = keyof typeof TRACOS;

@Component({
  selector: 'app-icone',
  templateUrl: './icone.component.html',
  styleUrl: './icone.component.scss',
})
export class IconeComponent {
  readonly nome = input.required<NomeIcone>();
  protected readonly traco = computed(() => TRACOS[this.nome()]);
}
