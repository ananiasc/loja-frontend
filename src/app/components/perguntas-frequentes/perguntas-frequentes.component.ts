import { Component, DestroyRef, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { EstadoCarga } from '../../interfaces/estado/estado-carga.enum';
import { PerguntaFrequenteDto } from '../../interfaces/pergunta-frequente/pergunta-frequente.dto';
import { PerguntaFrequenteService } from '../../services/pergunta-frequente/pergunta-frequente.service';
import { AvisoEstadoComponent } from '../aviso-estado/aviso-estado.component';
import { IconeComponent } from '../icone/icone.component';

@Component({
  selector: 'app-perguntas-frequentes',
  imports: [AvisoEstadoComponent, IconeComponent],
  templateUrl: './perguntas-frequentes.component.html',
  styleUrl: './perguntas-frequentes.component.scss',
})
export class PerguntasFrequentesComponent implements OnInit {
  protected readonly perguntas = signal<PerguntaFrequenteDto[]>([]);
  protected readonly estado = signal(EstadoCarga.CARREGANDO);
  protected readonly EstadoCarga = EstadoCarga;

  constructor(
    private readonly perguntaFrequenteService: PerguntaFrequenteService,
    private readonly destroyRef: DestroyRef,
  ) {}

  ngOnInit(): void {
    this.carregarPerguntas();
  }

  protected carregarPerguntas(): void {
    this.estado.set(EstadoCarga.CARREGANDO);
    this.perguntaFrequenteService
      .listar()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (perguntas) => {
          this.perguntas.set(perguntas);
          this.estado.set(perguntas.length ? EstadoCarga.PRONTO : EstadoCarga.VAZIO);
        },
        error: () => this.estado.set(EstadoCarga.ERRO),
      });
  }
}
