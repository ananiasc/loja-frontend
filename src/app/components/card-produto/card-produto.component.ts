import { CurrencyPipe } from '@angular/common';
import { Component, input } from '@angular/core';
import { LinkVazioDirective } from '../../directives/link-vazio/link-vazio.directive';
import { ProdutoDto } from '../../interfaces/produto/produto.dto';
import { UrlImagemPipe } from '../../pipes/url-imagem/url-imagem.pipe';
import { EstrelasComponent } from '../estrelas/estrelas.component';

@Component({
  selector: 'app-card-produto',
  imports: [CurrencyPipe, EstrelasComponent, LinkVazioDirective, UrlImagemPipe],
  templateUrl: './card-produto.component.html',
  styleUrl: './card-produto.component.scss',
})
export class CardProdutoComponent {
  readonly produto = input.required<ProdutoDto>();

  protected formato(valor: number): string {
    return Number.isInteger(valor) ? '1.0-0' : '1.2-2';
  }
}
