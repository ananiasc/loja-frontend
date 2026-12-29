import { Component, ElementRef, input, signal, viewChildren } from '@angular/core';
import { ProdutoDetalheDto } from '../../interfaces/produto/produto-detalhe.dto';
import { AvaliacoesProdutoComponent } from '../avaliacoes-produto/avaliacoes-produto.component';
import { PerguntasFrequentesComponent } from '../perguntas-frequentes/perguntas-frequentes.component';

export enum AbaProduto {
  DETALHES = 'detalhes',
  AVALIACOES = 'avaliacoes',
  PERGUNTAS = 'perguntas',
}

const ABAS = [
  { id: AbaProduto.DETALHES, rotulo: 'Detalhes do produto' },
  { id: AbaProduto.AVALIACOES, rotulo: 'Avaliações' },
  { id: AbaProduto.PERGUNTAS, rotulo: 'Perguntas frequentes' },
];

@Component({
  selector: 'app-abas-produto',
  imports: [AvaliacoesProdutoComponent, PerguntasFrequentesComponent],
  templateUrl: './abas-produto.component.html',
  styleUrl: './abas-produto.component.scss',
})
export class AbasProdutoComponent {
  readonly produto = input.required<ProdutoDetalheDto>();

  protected readonly abas = ABAS;
  protected readonly aberta = signal(AbaProduto.AVALIACOES);
  protected readonly AbaProduto = AbaProduto;

  private readonly botoes = viewChildren<ElementRef<HTMLButtonElement>>('aba');

  protected moverPeloTeclado(evento: KeyboardEvent, indice: number): void {
    const passo = { ArrowRight: 1, ArrowLeft: -1 }[evento.key];
    if (!passo) return;
    evento.preventDefault();
    const proximo = (indice + passo + ABAS.length) % ABAS.length;
    this.aberta.set(ABAS[proximo].id);
    this.botoes()[proximo]?.nativeElement.focus();
  }
}
