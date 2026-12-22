import { Component, computed, input, linkedSignal, output } from '@angular/core';
import { FiltroProdutoDto } from '../../interfaces/produto/filtro-produto.dto';
import { OpcoesFiltroDto } from '../../interfaces/produto/opcoes-filtro.dto';
import { PrecoPipe } from '../../pipes/preco/preco.pipe';
import { LIMITE_OPCOES_FILTRO } from '../../utils/constants';
import { IconeComponent } from '../icone/icone.component';
import { ListaOpcoesComponent } from './lista-opcoes/lista-opcoes.component';

type CampoUnico = 'categoria' | 'estilo' | 'marca';
type CampoLista = 'cor' | 'tamanho';

const mesmoTexto = (a: string, b: string): boolean => a.toLowerCase() === b.toLowerCase();

@Component({
  selector: 'app-painel-filtros',
  imports: [IconeComponent, ListaOpcoesComponent, PrecoPipe],
  templateUrl: './painel-filtros.component.html',
  styleUrl: './painel-filtros.component.scss',
})
export class PainelFiltrosComponent {
  readonly opcoes = input.required<OpcoesFiltroDto>();
  readonly filtro = input.required<FiltroProdutoDto>();
  readonly aplicar = output<FiltroProdutoDto>();

  protected readonly rascunho = linkedSignal(() => this.filtro());

  protected readonly limites = computed(() => {
    const { precoMinimo, precoMaximo } = this.opcoes();
    if (precoMinimo === null || precoMaximo === null) return null;
    const minimo = Math.floor(precoMinimo);
    const maximo = Math.ceil(precoMaximo);
    return minimo < maximo ? { minimo, maximo } : null;
  });

  protected readonly faixa = computed(() => {
    const limites = this.limites();
    if (!limites) return null;
    const { minimo, maximo } = limites;
    const ajustar = (valor: number) => Math.min(maximo, Math.max(minimo, valor));
    const posicao = (valor: number) => (valor - minimo) / (maximo - minimo);
    const de = ajustar(this.rascunho().precoMinimo ?? minimo);
    const ate = ajustar(this.rascunho().precoMaximo ?? maximo);
    return { minimo, maximo, de, ate, inicio: posicao(de), fim: posicao(ate) };
  });

  protected escolher(campo: CampoUnico, slug: string): void {
    this.rascunho.update((atual) => ({ ...atual, [campo]: atual[campo] === slug ? null : slug }));
  }

  protected alternar(campo: CampoLista, valor: string): void {
    this.rascunho.update((atual) => ({
      ...atual,
      [campo]: this.marcado(campo, valor)
        ? atual[campo].filter((item) => !mesmoTexto(item, valor))
        : [...atual[campo], valor],
    }));
  }

  protected marcado(campo: CampoLista, valor: string): boolean {
    return this.rascunho()[campo].some((item) => mesmoTexto(item, valor));
  }

  protected bloqueado(campo: CampoLista, valor: string): boolean {
    return this.rascunho()[campo].length >= LIMITE_OPCOES_FILTRO && !this.marcado(campo, valor);
  }

  protected clara(hex: string): boolean {
    const [vermelho, verde, azul] = [1, 3, 5].map((inicio) =>
      parseInt(hex.slice(inicio, inicio + 2), 16),
    );
    return vermelho * 0.299 + verde * 0.587 + azul * 0.114 > 170;
  }

  protected mudarMinimo(campo: HTMLInputElement): void {
    const faixa = this.faixa();
    if (!faixa) return;
    const valor = Math.min(Number(campo.value), faixa.ate);
    campo.value = String(valor);
    this.rascunho.update((atual) => ({
      ...atual,
      precoMinimo: valor > faixa.minimo ? valor : null,
    }));
  }

  protected mudarMaximo(campo: HTMLInputElement): void {
    const faixa = this.faixa();
    if (!faixa) return;
    const valor = Math.max(Number(campo.value), faixa.de);
    campo.value = String(valor);
    this.rascunho.update((atual) => ({
      ...atual,
      precoMaximo: valor < faixa.maximo ? valor : null,
    }));
  }
}
