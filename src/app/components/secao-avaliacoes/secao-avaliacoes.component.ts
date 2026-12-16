import { Component, DestroyRef, ElementRef, OnInit, input, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AvaliacaoDto } from '../../interfaces/avaliacao/avaliacao.dto';
import { EstadoCarga } from '../../interfaces/estado/estado-carga.enum';
import { SecaoDto } from '../../interfaces/secao/secao.dto';
import { AvaliacaoService } from '../../services/avaliacao/avaliacao.service';
import { AvisoEstadoComponent } from '../aviso-estado/aviso-estado.component';
import { EstrelasComponent } from '../estrelas/estrelas.component';
import { IconeComponent } from '../icone/icone.component';

@Component({
  selector: 'app-secao-avaliacoes',
  imports: [AvisoEstadoComponent, EstrelasComponent, IconeComponent],
  templateUrl: './secao-avaliacoes.component.html',
  styleUrl: './secao-avaliacoes.component.scss',
})
export class SecaoAvaliacoesComponent implements OnInit {
  readonly secao = input.required<SecaoDto>();

  protected readonly avaliacoes = signal<AvaliacaoDto[]>([]);
  protected readonly estado = signal(EstadoCarga.CARREGANDO);
  protected readonly EstadoCarga = EstadoCarga;

  private readonly trilho = viewChild<ElementRef<HTMLElement>>('trilho');

  constructor(
    private readonly avaliacaoService: AvaliacaoService,
    private readonly destroyRef: DestroyRef,
  ) {}

  ngOnInit(): void {
    this.carregarAvaliacoes();
  }

  protected carregarAvaliacoes(): void {
    this.estado.set(EstadoCarga.CARREGANDO);
    this.avaliacaoService
      .listar()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (avaliacoes) => {
          this.avaliacoes.set(avaliacoes);
          this.estado.set(avaliacoes.length ? EstadoCarga.PRONTO : EstadoCarga.VAZIO);
        },
        error: () => this.estado.set(EstadoCarga.ERRO),
      });
  }

  protected mover(direcao: 1 | -1): void {
    const trilho = this.trilho()?.nativeElement;
    if (!trilho) return;
    const [primeiro, segundo] = Array.from(trilho.children) as HTMLElement[];
    if (!segundo) return;
    const passo = segundo.offsetLeft - primeiro.offsetLeft;
    const fim = trilho.scrollWidth - trilho.clientWidth;
    const atual = trilho.scrollLeft;
    const noLimite = direcao === 1 ? atual >= fim - 2 : atual <= 2;
    const volta = direcao === 1 ? 0 : fim;
    trilho.scrollTo({ left: noLimite ? volta : atual + direcao * passo });
  }
}
