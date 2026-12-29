import { Component, computed, input, model, signal } from '@angular/core';
import { OfertaDto } from '../../interfaces/produto/oferta.dto';
import { ProdutoDetalheDto } from '../../interfaces/produto/produto-detalhe.dto';
import { VariacaoDto } from '../../interfaces/produto/variacao.dto';
import { PrecoPipe } from '../../pipes/preco/preco.pipe';
import { EstrelasComponent } from '../estrelas/estrelas.component';
import { IconeComponent } from '../icone/icone.component';

interface CorDisponivel {
  nome: string;
  hex: string;
}

@Component({
  selector: 'app-compra-produto',
  imports: [EstrelasComponent, IconeComponent, PrecoPipe],
  templateUrl: './compra-produto.component.html',
  styleUrl: './compra-produto.component.scss',
})
export class CompraProdutoComponent {
  readonly produto = input.required<ProdutoDetalheDto>();
  readonly variacao = model<VariacaoDto | null>(null);

  protected readonly quantidade = signal(1);

  protected readonly oferta = computed<OfertaDto>(() => this.variacao() ?? this.produto());

  protected readonly cores = computed(() => {
    const cores = new Map<string, CorDisponivel>();
    for (const { cor, corHex } of this.produto().variacoes) {
      if (!cores.has(cor)) {
        cores.set(cor, { nome: cor, hex: corHex });
      }
    }
    return Array.from(cores.values());
  });

  protected readonly tamanhos = computed(() => {
    const cor = this.variacao()?.cor;
    return this.produto().variacoes.filter((variacao) => variacao.cor === cor);
  });

  protected escolherCor(cor: string): void {
    if (cor === this.variacao()?.cor) return;
    const daCor = this.produto().variacoes.filter((variacao) => variacao.cor === cor);
    this.variacao.set(daCor.find((variacao) => variacao.disponivel) ?? daCor[0] ?? null);
  }

  protected escolherTamanho(variacao: VariacaoDto): void {
    if (variacao.disponivel) {
      this.variacao.set(variacao);
    }
  }

  protected alterarQuantidade(passo: 1 | -1): void {
    this.quantidade.update((atual) => Math.max(1, atual + passo));
  }
}
