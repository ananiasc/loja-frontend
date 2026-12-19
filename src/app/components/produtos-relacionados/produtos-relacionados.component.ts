import { Component, DestroyRef, OnInit, input, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { EstadoCarga } from '../../interfaces/estado/estado-carga.enum';
import { ProdutoDto } from '../../interfaces/produto/produto.dto';
import { ProdutoService } from '../../services/produto/produto.service';
import { AvisoEstadoComponent } from '../aviso-estado/aviso-estado.component';
import { CardProdutoComponent } from '../card-produto/card-produto.component';

@Component({
  selector: 'app-produtos-relacionados',
  imports: [AvisoEstadoComponent, CardProdutoComponent],
  templateUrl: './produtos-relacionados.component.html',
  styleUrl: './produtos-relacionados.component.scss',
  host: { '[class.vazia]': 'estado() === EstadoCarga.VAZIO' },
})
export class ProdutosRelacionadosComponent implements OnInit {
  readonly slug = input.required<string>();

  protected readonly produtos = signal<ProdutoDto[]>([]);
  protected readonly estado = signal(EstadoCarga.CARREGANDO);
  protected readonly EstadoCarga = EstadoCarga;

  constructor(
    private readonly produtoService: ProdutoService,
    private readonly destroyRef: DestroyRef,
  ) {}

  ngOnInit(): void {
    this.carregarRelacionados();
  }

  protected carregarRelacionados(): void {
    this.estado.set(EstadoCarga.CARREGANDO);
    this.produtoService
      .listarRelacionados(this.slug())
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
