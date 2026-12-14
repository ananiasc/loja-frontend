import { Component, DestroyRef, OnInit, input, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { LinkVazioDirective } from '../../directives/link-vazio/link-vazio.directive';
import { EstadoCarga } from '../../interfaces/estado/estado-carga.enum';
import { ProdutoDto } from '../../interfaces/produto/produto.dto';
import { SecaoDto } from '../../interfaces/secao/secao.dto';
import { SecaoService } from '../../services/secao/secao.service';
import { AvisoEstadoComponent } from '../aviso-estado/aviso-estado.component';
import { CardProdutoComponent } from '../card-produto/card-produto.component';

@Component({
  selector: 'app-secao-produtos',
  imports: [AvisoEstadoComponent, CardProdutoComponent, LinkVazioDirective],
  templateUrl: './secao-produtos.component.html',
  styleUrl: './secao-produtos.component.scss',
})
export class SecaoProdutosComponent implements OnInit {
  readonly secao = input.required<SecaoDto>();

  protected readonly produtos = signal<ProdutoDto[]>([]);
  protected readonly estado = signal(EstadoCarga.CARREGANDO);
  protected readonly EstadoCarga = EstadoCarga;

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
