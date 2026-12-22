import { Component, computed, input } from '@angular/core';
import { Params, RouterLink } from '@angular/router';
import { IconeComponent } from '../icone/icone.component';

const SEM_RETICENCIAS = 5;

@Component({
  selector: 'app-paginacao',
  imports: [IconeComponent, RouterLink],
  templateUrl: './paginacao.component.html',
  styleUrl: './paginacao.component.scss',
})
export class PaginacaoComponent {
  readonly pagina = input.required<number>();
  readonly totalPaginas = input.required<number>();
  readonly parametros = input<Params>({});

  protected readonly itens = computed(() => {
    const total = this.totalPaginas();
    const ultima = total - 1;
    const centro = Math.min(Math.max(this.pagina(), 1), ultima - 1);
    const visiveis = Array.from({ length: total }, (_, indice) => indice).filter(
      (indice) =>
        total <= SEM_RETICENCIAS ||
        indice === 0 ||
        indice === ultima ||
        Math.abs(indice - centro) <= 1,
    );
    return visiveis.map((indice, posicao) => ({
      indice,
      salto: posicao > 0 && indice - visiveis[posicao - 1] > 1,
    }));
  });

  protected destino(pagina: number): Params {
    return { ...this.parametros(), pagina: pagina || null };
  }
}
