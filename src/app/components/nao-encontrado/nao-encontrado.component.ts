import { Component, OnInit, RESPONSE_INIT, inject } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { NAO_ENCONTRADO } from '../../utils/constants';

@Component({
  selector: 'app-nao-encontrado',
  imports: [RouterLink],
  templateUrl: './nao-encontrado.component.html',
  styleUrl: './nao-encontrado.component.scss',
})
export class NaoEncontradoComponent implements OnInit {
  protected readonly NAO_ENCONTRADO = NAO_ENCONTRADO;

  private readonly resposta = inject(RESPONSE_INIT, { optional: true });

  constructor(private readonly titulo: Title) {}

  ngOnInit(): void {
    this.titulo.setTitle(NAO_ENCONTRADO);
    if (this.resposta) {
      this.resposta.status = 404;
    }
  }
}
