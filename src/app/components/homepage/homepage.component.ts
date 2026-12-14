import { Component, DestroyRef, OnInit, computed, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { EstadoCarga } from '../../interfaces/estado/estado-carga.enum';
import { EstatisticaDto } from '../../interfaces/institucional/estatistica.dto';
import { MarcaDto } from '../../interfaces/institucional/marca.dto';
import { SecaoDto } from '../../interfaces/secao/secao.dto';
import { TipoSecao } from '../../interfaces/secao/tipo-secao.enum';
import { InstitucionalService } from '../../services/institucional/institucional.service';
import { SecaoService } from '../../services/secao/secao.service';
import { AvisoEstadoComponent } from '../aviso-estado/aviso-estado.component';
import { FaixaMarcasComponent } from '../faixa-marcas/faixa-marcas.component';
import { ReservaSecaoComponent } from '../reserva-secao/reserva-secao.component';
import { SecaoAvaliacoesComponent } from '../secao-avaliacoes/secao-avaliacoes.component';
import { SecaoEstilosComponent } from '../secao-estilos/secao-estilos.component';
import { SecaoProdutosComponent } from '../secao-produtos/secao-produtos.component';
import { TopoComponent } from '../topo/topo.component';

@Component({
  selector: 'app-homepage',
  imports: [
    AvisoEstadoComponent,
    FaixaMarcasComponent,
    ReservaSecaoComponent,
    SecaoAvaliacoesComponent,
    SecaoEstilosComponent,
    SecaoProdutosComponent,
    TopoComponent,
  ],
  templateUrl: './homepage.component.html',
  styleUrl: './homepage.component.scss',
})
export class HomepageComponent implements OnInit {
  protected readonly estatisticas = signal<EstatisticaDto[]>([]);
  protected readonly estadoEstatisticas = signal(EstadoCarga.CARREGANDO);
  protected readonly marcas = signal<MarcaDto[]>([]);
  protected readonly estadoMarcas = signal(EstadoCarga.CARREGANDO);
  protected readonly secoes = signal<SecaoDto[]>([]);
  protected readonly estadoSecoes = signal(EstadoCarga.CARREGANDO);
  protected readonly TipoSecao = TipoSecao;

  protected readonly blocos = computed(() =>
    this.secoes().map((secao, indice, todas) => ({
      secao,
      comDivisor:
        secao.tipo === TipoSecao.PRODUTOS && todas[indice + 1]?.tipo === TipoSecao.PRODUTOS,
    })),
  );

  constructor(
    private readonly institucionalService: InstitucionalService,
    private readonly secaoService: SecaoService,
    private readonly destroyRef: DestroyRef,
  ) {}

  ngOnInit(): void {
    this.carregarInstitucional();
    this.carregarSecoes();
  }

  protected carregarInstitucional(): void {
    this.estadoEstatisticas.set(EstadoCarga.CARREGANDO);
    this.estadoMarcas.set(EstadoCarga.CARREGANDO);
    this.institucionalService
      .buscar()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ({ estatisticas, marcas }) => {
          this.estatisticas.set(estatisticas);
          this.estadoEstatisticas.set(estatisticas.length ? EstadoCarga.PRONTO : EstadoCarga.VAZIO);
          this.marcas.set(marcas);
          this.estadoMarcas.set(marcas.length ? EstadoCarga.PRONTO : EstadoCarga.VAZIO);
        },
        error: () => {
          this.estadoEstatisticas.set(EstadoCarga.ERRO);
          this.estadoMarcas.set(EstadoCarga.ERRO);
        },
      });
  }

  protected carregarSecoes(): void {
    this.estadoSecoes.set(EstadoCarga.CARREGANDO);
    this.secaoService
      .listar()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (secoes) => {
          this.secoes.set(secoes);
          this.estadoSecoes.set(secoes.length ? EstadoCarga.PRONTO : EstadoCarga.VAZIO);
        },
        error: () => this.estadoSecoes.set(EstadoCarga.ERRO),
      });
  }
}
