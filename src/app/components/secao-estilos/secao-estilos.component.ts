import { Component, DestroyRef, OnInit, input, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FalhaImagemDirective } from '../../directives/falha-imagem/falha-imagem.directive';
import { LinkVazioDirective } from '../../directives/link-vazio/link-vazio.directive';
import { EstadoCarga } from '../../interfaces/estado/estado-carga.enum';
import { EstiloDto } from '../../interfaces/estilo/estilo.dto';
import { SecaoDto } from '../../interfaces/secao/secao.dto';
import { UrlImagemPipe } from '../../pipes/url-imagem/url-imagem.pipe';
import { EstiloService } from '../../services/estilo/estilo.service';
import { AvisoEstadoComponent } from '../aviso-estado/aviso-estado.component';

@Component({
  selector: 'app-secao-estilos',
  imports: [AvisoEstadoComponent, FalhaImagemDirective, LinkVazioDirective, UrlImagemPipe],
  templateUrl: './secao-estilos.component.html',
  styleUrl: './secao-estilos.component.scss',
})
export class SecaoEstilosComponent implements OnInit {
  readonly secao = input.required<SecaoDto>();

  protected readonly estilos = signal<EstiloDto[]>([]);
  protected readonly estado = signal(EstadoCarga.CARREGANDO);
  protected readonly EstadoCarga = EstadoCarga;

  constructor(
    private readonly estiloService: EstiloService,
    private readonly destroyRef: DestroyRef,
  ) {}

  ngOnInit(): void {
    this.carregarEstilos();
  }

  protected carregarEstilos(): void {
    this.estado.set(EstadoCarga.CARREGANDO);
    this.estiloService
      .listar()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (estilos) => {
          this.estilos.set(estilos);
          this.estado.set(estilos.length ? EstadoCarga.PRONTO : EstadoCarga.VAZIO);
        },
        error: () => this.estado.set(EstadoCarga.ERRO),
      });
  }
}
