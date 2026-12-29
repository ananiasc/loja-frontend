import {
  Component,
  DestroyRef,
  ElementRef,
  OnInit,
  computed,
  effect,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, Router, RouterLink, convertToParamMap } from '@angular/router';
import { Subscription } from 'rxjs';
import { EstadoCarga } from '../../interfaces/estado/estado-carga.enum';
import { PaginaDto } from '../../interfaces/pagina/pagina.dto';
import { FiltroProdutoDto } from '../../interfaces/produto/filtro-produto.dto';
import { OpcoesFiltroDto } from '../../interfaces/produto/opcoes-filtro.dto';
import { OrdemProduto } from '../../interfaces/produto/ordem-produto.enum';
import { ProdutoDto } from '../../interfaces/produto/produto.dto';
import { ProdutoService } from '../../services/produto/produto.service';
import { LARGURA_DESKTOP } from '../../utils/constants';
import { lerFiltro, montarUrl } from '../../utils/filtro-url';
import { contemTexto } from '../../utils/lista-texto';
import { AvisoEstadoComponent } from '../aviso-estado/aviso-estado.component';
import { CardProdutoComponent } from '../card-produto/card-produto.component';
import { IconeComponent } from '../icone/icone.component';
import { PaginacaoComponent } from '../paginacao/paginacao.component';
import { PainelFiltrosComponent } from '../painel-filtros/painel-filtros.component';
import { ItemTrilha, TrilhaComponent } from '../trilha/trilha.component';

const TITULO_PADRAO = 'Loja';

const ORDENS = [
  { valor: OrdemProduto.MAIS_POPULARES, rotulo: 'Mais populares' },
  { valor: OrdemProduto.MAIS_RECENTES, rotulo: 'Mais recentes' },
  { valor: OrdemProduto.MENOR_PRECO, rotulo: 'Menor preço' },
  { valor: OrdemProduto.MAIOR_PRECO, rotulo: 'Maior preço' },
];

@Component({
  selector: 'app-pagina-listagem',
  imports: [
    AvisoEstadoComponent,
    CardProdutoComponent,
    IconeComponent,
    PaginacaoComponent,
    PainelFiltrosComponent,
    RouterLink,
    TrilhaComponent,
  ],
  templateUrl: './pagina-listagem.component.html',
  styleUrl: './pagina-listagem.component.scss',
  host: { '(window:resize)': 'fecharNoDesktop()' },
})
export class PaginaListagemComponent implements OnInit {
  protected readonly ordens = ORDENS;
  protected readonly EstadoCarga = EstadoCarga;

  protected readonly filtro = signal<FiltroProdutoDto>(lerFiltro(convertToParamMap({})));
  protected readonly pagina = signal<PaginaDto<ProdutoDto> | null>(null);
  protected readonly estado = signal(EstadoCarga.CARREGANDO);
  protected readonly opcoes = signal<OpcoesFiltroDto | null>(null);
  protected readonly estadoOpcoes = signal(EstadoCarga.CARREGANDO);
  protected readonly gavetaAberta = signal(false);

  protected readonly parametros = computed(() => montarUrl(this.filtro()));

  protected readonly nomeEscolhido = computed(() => {
    const opcoes = this.opcoes();
    const { categoria, estilo, marca } = this.filtro();
    const grupos = [
      { escolhidos: categoria, opcoes: opcoes?.categorias },
      { escolhidos: estilo, opcoes: opcoes?.estilos },
      { escolhidos: marca, opcoes: opcoes?.marcas },
    ];
    const grupo = grupos.find(({ escolhidos }) => escolhidos.length);
    if (grupo?.escolhidos.length !== 1) return null;
    return grupo.opcoes?.find(({ slug }) => contemTexto(grupo.escolhidos, slug))?.nome ?? null;
  });

  protected readonly titulo = computed(() => {
    const nome = this.nomeEscolhido();
    if (nome) return nome;
    if (this.filtro().promocao) return 'Promoções';
    return this.filtro().ordem === OrdemProduto.MAIS_RECENTES ? 'Novidades' : TITULO_PADRAO;
  });

  protected readonly trilha = computed<ItemTrilha[]>(() => {
    const nome = this.nomeEscolhido();
    const inicio = { rotulo: 'Início', link: '/' };
    return nome
      ? [inicio, { rotulo: 'Loja', link: '/loja' }, { rotulo: nome }]
      : [inicio, { rotulo: 'Loja' }];
  });

  protected readonly intervalo = computed(() => {
    const pagina = this.pagina();
    if (!pagina) return null;
    const { number, size, totalElements } = pagina.page;
    const inicio = number * size;
    return { de: inicio + 1, ate: inicio + pagina.content.length, total: totalElements };
  });

  private readonly gaveta = viewChild.required<ElementRef<HTMLDialogElement>>('gaveta');
  private carga?: Subscription;

  constructor(
    private readonly produtoService: ProdutoService,
    private readonly rota: ActivatedRoute,
    private readonly router: Router,
    private readonly destroyRef: DestroyRef,
    tituloDaAba: Title,
  ) {
    effect(() => {
      const titulo = this.titulo();
      tituloDaAba.setTitle(titulo === TITULO_PADRAO ? titulo : `${titulo} | ${TITULO_PADRAO}`);
    });
  }

  ngOnInit(): void {
    this.carregarOpcoes();
    this.rota.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((parametros) => {
      this.filtro.set(lerFiltro(parametros));
      this.carregarProdutos();
    });
  }

  protected carregarOpcoes(): void {
    this.estadoOpcoes.set(EstadoCarga.CARREGANDO);
    this.produtoService
      .buscarOpcoesFiltro()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (opcoes) => {
          this.opcoes.set(opcoes);
          this.estadoOpcoes.set(EstadoCarga.PRONTO);
        },
        error: () => this.estadoOpcoes.set(EstadoCarga.ERRO),
      });
  }

  protected carregarProdutos(): void {
    this.carga?.unsubscribe();
    this.pagina.set(null);
    this.estado.set(EstadoCarga.CARREGANDO);
    this.carga = this.produtoService
      .listar(this.filtro())
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (pagina) => {
          const ultima = Math.max(pagina.page.totalPages - 1, 0);
          if (this.filtro().pagina > ultima) {
            this.navegar({ pagina: ultima }, true);
            return;
          }
          this.pagina.set(pagina);
          this.estado.set(pagina.content.length ? EstadoCarga.PRONTO : EstadoCarga.VAZIO);
        },
        error: () => this.estado.set(EstadoCarga.ERRO),
      });
  }

  protected ordenar(valor: string): void {
    const ordem = ORDENS.find((opcao) => opcao.valor === valor)?.valor;
    if (ordem) this.navegar({ ordem, pagina: 0 });
  }

  protected aplicar(filtro: FiltroProdutoDto): void {
    this.fecharGaveta();
    this.navegar({ ...filtro, pagina: 0 });
  }

  protected abrirGaveta(): void {
    this.gaveta().nativeElement.showModal();
    this.gavetaAberta.set(true);
  }

  protected fecharGaveta(): void {
    if (this.gavetaAberta()) this.gaveta().nativeElement.close();
  }

  protected fecharNoFundo(evento: Event): void {
    if (evento.target === this.gaveta().nativeElement) this.fecharGaveta();
  }

  protected fecharNoDesktop(): void {
    if (window.innerWidth >= LARGURA_DESKTOP) this.fecharGaveta();
  }

  private navegar(mudanca: Partial<FiltroProdutoDto>, replaceUrl = false): void {
    void this.router.navigate([], {
      relativeTo: this.rota,
      queryParams: montarUrl({ ...this.filtro(), ...mudanca }),
      replaceUrl,
    });
  }
}
