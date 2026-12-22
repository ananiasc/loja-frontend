import { TestBed } from '@angular/core/testing';
import { RodapeComponent } from './rodape.component';

describe('RodapeComponent', () => {
  let elemento: HTMLElement;

  beforeEach(async () => {
    const fixture = TestBed.createComponent(RodapeComponent);
    await fixture.whenStable();
    elemento = fixture.nativeElement;
  });

  it('agrupa os links em quatro colunas com nome', () => {
    const colunas = Array.from(elemento.querySelectorAll('nav'));
    expect(colunas.map((coluna) => coluna.getAttribute('aria-label'))).toEqual([
      'Empresa',
      'Ajuda',
      'Dúvidas',
      'Conteúdo',
    ]);
    expect(colunas.map((coluna) => coluna.querySelectorAll('a').length)).toEqual([4, 4, 4, 4]);
  });

  it('dá nome às redes e às formas de pagamento', () => {
    const redes = Array.from(elemento.querySelectorAll('.redes a'));
    const pagamentos = Array.from(elemento.querySelectorAll<HTMLImageElement>('.pagamentos img'));
    expect(redes.map((link) => link.getAttribute('aria-label'))).toEqual([
      'Twitter',
      'Facebook',
      'Instagram',
      'GitHub',
    ]);
    expect(pagamentos.map(({ alt }) => alt)).toEqual([
      'Visa',
      'Mastercard',
      'PayPal',
      'Apple Pay',
      'Google Pay',
    ]);
    expect(pagamentos[0].getAttribute('src')).toBe('/icons/visa.svg');
  });

  it('o logo leva ao início', async () => {
    const fixture = TestBed.createComponent(RodapeComponent);
    await fixture.whenStable();
    const logo = fixture.nativeElement.querySelector('a[aria-label="Loja, início"]');
    expect(logo.getAttribute('href')).toBe('/');
  });
});
