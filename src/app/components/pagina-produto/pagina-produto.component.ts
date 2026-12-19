import { HttpErrorResponse } from '@angular/common/http';
import {
  Component,
  DestroyRef,
  OnInit,
  RESPONSE_INIT,
  computed,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { LinkVazioDirective } from '../../directives/link-vazio/link-vazio.directive';
import { EstadoCarga } from '../../interfaces/estado/estado-carga.enum';
import { OfertaDto } from '../../interfaces/produto/oferta.dto';
import { ProdutoDetalheDto } from '../../interfaces/produto/produto-detalhe.dto';
import { VariacaoDto } from '../../interfaces/produto/variacao.dto';
import { ProdutoService } from '../../services/produto/produto.service';
import { AbasProdutoComponent } from '../abas-produto/abas-produto.component';
import { AvisoEstadoComponent } from '../aviso-estado/aviso-estado.component';
import { CompraProdutoComponent } from '../compra-produto/compra-produto.component';
import { GaleriaProdutoComponent } from '../galeria-produto/galeria-produto.component';
import { IconeComponent } from '../icone/icone.component';
import { ProdutosRelacionadosComponent } from '../produtos-relacionados/produtos-relacionados.component';
import { ReservaSecaoComponent } from '../reserva-secao/reserva-secao.component';

export const NAO_ENCONTRADO = 'Página não encontrada';

@Component({
  selector: 'app-pagina-produto',
  imports: [
    AbasProdutoComponent,
    AvisoEstadoComponent,
    CompraProdutoComponent,
    GaleriaProdutoComponent,
    IconeComponent,
    LinkVazioDirective,
    ProdutosRelacionadosComponent,
    ReservaSecaoComponent,
    RouterLink,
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
  protected readonly NAO_ENCONTRADO = NAO_ENCONTRADO;

  protected readonly oferta = computed<OfertaDto | null>(() => this.variacao() ?? this.produto());

  private readonly resposta = inject(RESPONSE_INIT, { optional: true });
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
            this.titulo.setTitle(NAO_ENCONTRADO);
            if (this.resposta) {
              this.resposta.status = 404;
            }
          }
          this.estado.set(EstadoCarga.ERRO);
        },
      });
  }
}
