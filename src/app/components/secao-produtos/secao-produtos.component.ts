import { Component, DestroyRef, OnInit, input, computed, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { EstadoCarga } from '../../interfaces/estado/estado-carga.enum';
import { OrdemProduto } from '../../interfaces/produto/ordem-produto.enum';
import { ProdutoDto } from '../../interfaces/produto/produto.dto';
import { SecaoDto } from '../../interfaces/secao/secao.dto';
import { SecaoService } from '../../services/secao/secao.service';
import { SECAO_NOVIDADES } from '../../utils/constants';
import { AvisoEstadoComponent } from '../aviso-estado/aviso-estado.component';
import { CardProdutoComponent } from '../card-produto/card-produto.component';

@Component({
  selector: 'app-secao-produtos',
  imports: [AvisoEstadoComponent, CardProdutoComponent, RouterLink],
  templateUrl: './secao-produtos.component.html',
  styleUrl: './secao-produtos.component.scss',
})
export class SecaoProdutosComponent implements OnInit {
  readonly secao = input.required<SecaoDto>();

  protected readonly produtos = signal<ProdutoDto[]>([]);
  protected readonly estado = signal(EstadoCarga.CARREGANDO);
  protected readonly EstadoCarga = EstadoCarga;

  protected readonly ordem = computed(() =>
    this.secao().slug === SECAO_NOVIDADES
      ? OrdemProduto.MAIS_RECENTES
      : OrdemProduto.MAIS_POPULARES,
  );

  constructor(
    private readonly secaoService: SecaoService,
    private readonly destroyRef: DestroyRef,
  ) {}

  ngOnInit(): void {
    this.carregarProdutos();
  }

  protected carregarProdutos(): void {
    this.estado.set(EstadoCarga.CARREGANDO);
    this.secaoService
      .listarProdutos(this.secao().slug)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (produtos) => {
          this.produtos.set(produtos);
          this.estado.set(produtos.length ? EstadoCarga.PRONTO : EstadoCarga.VAZIO);
        },
        error: () => this.estado.set(EstadoCarga.ERRO),
      });
  }
}
