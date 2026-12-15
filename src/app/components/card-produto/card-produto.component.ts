import { CurrencyPipe } from '@angular/common';
import { Component, input } from '@angular/core';
import { FalhaImagemDirective } from '../../directives/falha-imagem/falha-imagem.directive';
import { LinkVazioDirective } from '../../directives/link-vazio/link-vazio.directive';
import { ProdutoDto } from '../../interfaces/produto/produto.dto';
import { MOEDA } from '../../providers/locale/locale.provider';
import { UrlImagemPipe } from '../../pipes/url-imagem/url-imagem.pipe';
import { EstrelasComponent } from '../estrelas/estrelas.component';

@Component({
  selector: 'app-card-produto',
  imports: [
    CurrencyPipe,
    EstrelasComponent,
    FalhaImagemDirective,
    LinkVazioDirective,
    UrlImagemPipe,
  ],
  templateUrl: './card-produto.component.html',
  styleUrl: './card-produto.component.scss',
})
export class CardProdutoComponent {
  readonly produto = input.required<ProdutoDto>();

  protected readonly moeda = MOEDA;

  protected formato(valor: number): string {
    return Number.isInteger(valor) ? '1.0-0' : '1.2-2';
  }
}
