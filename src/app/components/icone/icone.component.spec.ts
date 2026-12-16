import { TestBed } from '@angular/core/testing';
import { IconeComponent } from './icone.component';

describe('IconeComponent', () => {
  it('desenha o ícone pedido e o esconde do leitor de tela', async () => {
    const fixture = TestBed.createComponent(IconeComponent);
    const elemento: HTMLElement = fixture.nativeElement;
    fixture.componentRef.setInput('nome', 'fechar');
    await fixture.whenStable();
    expect(elemento.querySelector('path')!.getAttribute('d')).toBe('M5 5l14 14M19 5L5 19');
    expect(elemento.querySelector('svg')!.getAttribute('aria-hidden')).toBe('true');

    fixture.componentRef.setInput('nome', 'menu');
    await fixture.whenStable();
    expect(elemento.querySelector('path')!.getAttribute('d')).toBe('M3 5.5h18M3 12h18M3 18.5h18');
  });
});
