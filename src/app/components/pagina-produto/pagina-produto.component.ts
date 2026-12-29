import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, OnInit, computed, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';
import { EstadoCarga } from '../../interfaces/estado/estado-carga.enum';
import { OfertaDto } from '../../interfaces/produto/oferta.dto';
import { ProdutoDetalheDto } from '../../interfaces/produto/produto-detalhe.dto';
import { VariacaoDto } from '../../interfaces/produto/variacao.dto';
import { ProdutoService } from '../../services/produto/produto.service';
import { AbasProdutoComponent } from '../abas-produto/abas-produto.component';
import { AvisoEstadoComponent } from '../aviso-estado/aviso-estado.component';
import { CompraProdutoComponent } from '../compra-produto/compra-produto.component';
import { GaleriaProdutoComponent } from '../galeria-produto/galeria-produto.component';
import { NaoEncontradoComponent } from '../nao-encontrado/nao-encontrado.component';
import { ProdutosRelacionadosComponent } from '../produtos-relacionados/produtos-relacionados.component';
import { ReservaSecaoComponent } from '../reserva-secao/reserva-secao.component';
import { ItemTrilha, TrilhaComponent } from '../trilha/trilha.component';

@Component({
  selector: 'app-pagina-produto',
  imports: [
    AbasProdutoComponent,
    AvisoEstadoComponent,
    CompraProdutoComponent,
    GaleriaProdutoComponent,
    NaoEncontradoComponent,
    ProdutosRelacionadosComponent,
    ReservaSecaoComponent,
    TrilhaComponent,
  ],
  templateUrl: './pagina-produto.component.html',
  styleUrl: './pagina-produto.component.scss',
})
export class PaginaProdutoComponent implements OnInit {
  protected readonly produto = signal<ProdutoDetalheDto | null>(null);
  protected readonly variacao = signal<VariacaoDto | null>(null);
  protected readonly estado = signal(EstadoCarga.CARREGANDO);
  protected readonly naoEncontrado = signal(false);
  protected readonly EstadoCarga = EstadoCarga;

  protected readonly oferta = computed<OfertaDto | null>(() => this.variacao() ?? this.produto());

  protected readonly trilha = computed<ItemTrilha[]>(() => {
    const categoria = this.produto()?.categoria;
    const base = [
      { rotulo: 'Início', link: '/' },
      { rotulo: 'Loja', link: '/loja' },
    ];
    return categoria
      ? [
          ...base,
          { rotulo: categoria.nome, link: '/loja', parametros: { categoria: categoria.slug } },
        ]
      : base;
  });

  private slug = '';
  private carga?: Subscription;

  constructor(
    private readonly produtoService: ProdutoService,
    private readonly rota: ActivatedRoute,
    private readonly titulo: Title,
    private readonly destroyRef: DestroyRef,
  ) {}

  ngOnInit(): void {
    this.rota.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((parametros) => {
      this.slug = parametros.get('slug') ?? '';
      this.carregarProduto();
    });
  }

  protected carregarProduto(): void {
    this.carga?.unsubscribe();
    this.produto.set(null);
    this.variacao.set(null);
    this.naoEncontrado.set(false);
    this.estado.set(EstadoCarga.CARREGANDO);
    this.carga = this.produtoService
      .buscar(this.slug)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (produto) => {
          this.produto.set(produto);
          this.variacao.set(produto.variacoes[0] ?? null);
          this.estado.set(EstadoCarga.PRONTO);
          this.titulo.setTitle(`${produto.nome} | Loja`);
        },
        error: (erro: unknown) => {
          if (erro instanceof HttpErrorResponse && erro.status === 404) {
            this.naoEncontrado.set(true);
          }
          this.estado.set(EstadoCarga.ERRO);
        },
      });
  }
}
