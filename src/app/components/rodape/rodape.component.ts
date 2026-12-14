import { Component } from '@angular/core';
import { LinkVazioDirective } from '../../directives/link-vazio/link-vazio.directive';

@Component({
  selector: 'app-rodape',
  imports: [LinkVazioDirective],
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
    { titulo: 'Company', links: ['About', 'Features', 'Works', 'Career'] },
    {
      titulo: 'Help',
      links: ['Customer Support', 'Delivery Details', 'Terms & Conditions', 'Privacy Policy'],
    },
    { titulo: 'FAQ', links: ['Account', 'Manage Deliveries', 'Orders', 'Payments'] },
    {
      titulo: 'Resources',
      links: ['Free eBooks', 'Development Tutorial', 'How to - Blog', 'Youtube Playlist'],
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
