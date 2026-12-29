import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LinkVazioDirective } from '../../directives/link-vazio/link-vazio.directive';

@Component({
  selector: 'app-rodape',
  imports: [LinkVazioDirective, RouterLink],
  templateUrl: './rodape.component.html',
  styleUrl: './rodape.component.scss',
})
export class RodapeComponent {
  protected readonly redes = [
    { nome: 'Twitter', icone: 'twitter' },
    { nome: 'Facebook', icone: 'facebook' },
    { nome: 'Instagram', icone: 'instagram' },
    { nome: 'GitHub', icone: 'github' },
  ];

  protected readonly colunas = [
    { titulo: 'Empresa', links: ['Sobre', 'Funcionalidades', 'Projetos', 'Carreiras'] },
    {
      titulo: 'Ajuda',
      links: ['Atendimento', 'Detalhes da entrega', 'Termos e condições', 'Privacidade'],
    },
    { titulo: 'Dúvidas', links: ['Conta', 'Entregas', 'Pedidos', 'Pagamentos'] },
    {
      titulo: 'Conteúdo',
      links: ['E-books grátis', 'Tutoriais', 'Blog', 'Playlist no YouTube'],
    },
  ];

  protected readonly pagamentos = [
    { nome: 'Visa', icone: 'visa' },
    { nome: 'Mastercard', icone: 'mastercard' },
    { nome: 'PayPal', icone: 'paypal' },
    { nome: 'Apple Pay', icone: 'applepay' },
    { nome: 'Google Pay', icone: 'googlepay' },
  ];
}
