import { Component, DestroyRef, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { EstadoCarga } from '../../interfaces/estado/estado-carga.enum';
import { MarcaDto } from '../../interfaces/marca/marca.dto';
import { MarcaService } from '../../services/marca/marca.service';
import { AvisoEstadoComponent } from '../aviso-estado/aviso-estado.component';
import { LogoMarcaComponent } from '../logo-marca/logo-marca.component';
import { ItemTrilha, TrilhaComponent } from '../trilha/trilha.component';

@Component({
  selector: 'app-pagina-marcas',
  imports: [AvisoEstadoComponent, LogoMarcaComponent, RouterLink, TrilhaComponent],
  templateUrl: './pagina-marcas.component.html',
  styleUrl: './pagina-marcas.component.scss',
})
export class PaginaMarcasComponent implements OnInit {
  protected readonly trilha: ItemTrilha[] = [{ rotulo: 'Início', link: '/' }, { rotulo: 'Marcas' }];
  protected readonly marcas = signal<MarcaDto[]>([]);
  protected readonly estado = signal(EstadoCarga.CARREGANDO);
  protected readonly EstadoCarga = EstadoCarga;

  constructor(
    private readonly marcaService: MarcaService,
    private readonly destroyRef: DestroyRef,
  ) {}

  ngOnInit(): void {
    this.carregarMarcas();
  }

  protected carregarMarcas(): void {
    this.estado.set(EstadoCarga.CARREGANDO);
    this.marcaService
      .listar()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (marcas) => {
          this.marcas.set(marcas);
          this.estado.set(marcas.length ? EstadoCarga.PRONTO : EstadoCarga.VAZIO);
        },
        error: () => this.estado.set(EstadoCarga.ERRO),
      });
  }
}
