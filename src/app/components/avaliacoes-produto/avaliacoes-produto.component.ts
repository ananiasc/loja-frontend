import { DatePipe } from '@angular/common';
import { Component, DestroyRef, OnInit, computed, input, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subscription } from 'rxjs';
import { AvaliacaoProdutoDto } from '../../interfaces/avaliacao/avaliacao-produto.dto';
import { OrdemAvaliacao } from '../../interfaces/avaliacao/ordem-avaliacao.enum';
import { EstadoCarga } from '../../interfaces/estado/estado-carga.enum';
import { ProdutoService } from '../../services/produto/produto.service';
import { AvisoEstadoComponent } from '../aviso-estado/aviso-estado.component';
import { EstrelasComponent } from '../estrelas/estrelas.component';

const ORDENS = [
  { valor: OrdemAvaliacao.RECENTES, rotulo: 'Mais recentes' },
  { valor: OrdemAvaliacao.MAIOR_NOTA, rotulo: 'Maior nota' },
  { valor: OrdemAvaliacao.MENOR_NOTA, rotulo: 'Menor nota' },
];

@Component({
  selector: 'app-avaliacoes-produto',
  imports: [AvisoEstadoComponent, DatePipe, EstrelasComponent],
  templateUrl: './avaliacoes-produto.component.html',
  styleUrl: './avaliacoes-produto.component.scss',
})
export class AvaliacoesProdutoComponent implements OnInit {
  readonly slug = input.required<string>();

  protected readonly ordens = ORDENS;
  protected readonly ordem = signal(OrdemAvaliacao.RECENTES);
  protected readonly avaliacoes = signal<AvaliacaoProdutoDto[]>([]);
  protected readonly total = signal(0);
  protected readonly pagina = signal(0);
  protected readonly totalPaginas = signal(0);
  protected readonly estado = signal(EstadoCarga.CARREGANDO);
  protected readonly carregandoMais = signal(false);
  protected readonly erroMais = signal(false);
  protected readonly EstadoCarga = EstadoCarga;

  protected readonly temMais = computed(() => this.pagina() + 1 < this.totalPaginas());

  private carga?: Subscription;

  constructor(
    private readonly produtoService: ProdutoService,
    private readonly destroyRef: DestroyRef,
  ) {}

  ngOnInit(): void {
    this.carregarAvaliacoes();
  }

  protected ordenar(valor: string): void {
    const ordem = ORDENS.find((opcao) => opcao.valor === valor)?.valor;
    if (!ordem || ordem === this.ordem()) return;
    this.ordem.set(ordem);
    this.carregarAvaliacoes();
  }

  protected carregarAvaliacoes(): void {
    this.estado.set(EstadoCarga.CARREGANDO);
    this.avaliacoes.set([]);
    this.buscar(0);
  }

  protected carregarMais(): void {
    if (this.carregandoMais()) return;
    this.buscar(this.pagina() + 1);
  }

  private buscar(pagina: number): void {
    const primeira = pagina === 0;
    this.carga?.unsubscribe();
    this.carregandoMais.set(!primeira);
    this.erroMais.set(false);
    this.carga = this.produtoService
      .listarAvaliacoes(this.slug(), this.ordem(), pagina)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ({ content, page }) => {
          this.avaliacoes.update((atuais) => (primeira ? content : [...atuais, ...content]));
          this.total.set(page.totalElements);
          this.pagina.set(page.number);
          this.totalPaginas.set(page.totalPages);
          this.carregandoMais.set(false);
          this.estado.set(this.avaliacoes().length ? EstadoCarga.PRONTO : EstadoCarga.VAZIO);
        },
        error: () => {
          this.carregandoMais.set(false);
          if (primeira) {
            this.estado.set(EstadoCarga.ERRO);
          } else {
            this.erroMais.set(true);
          }
        },
      });
  }
}
