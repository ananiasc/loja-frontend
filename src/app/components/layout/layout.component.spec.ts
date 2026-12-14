import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { LayoutComponent } from './layout.component';

describe('LayoutComponent', () => {
  let elemento: HTMLElement;

  beforeEach(async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(LayoutComponent);
    await fixture.whenStable();
    elemento = fixture.nativeElement;
  });

  it('coloca as partes comuns em volta da página', () => {
    expect(Array.from(elemento.children).map(({ localName }) => localName)).toEqual([
      'app-barra-aviso',
      'app-cabecalho',
      'main',
      'app-newsletter',
      'app-rodape',
    ]);
    expect(elemento.querySelector('main router-outlet')).not.toBeNull();
  });

  it('nenhum link sem destino navega', () => {
    const links = Array.from(elemento.querySelectorAll('a'));
    expect(links.length).toBeGreaterThan(20);
    for (const link of links) {
      const clicar = new MouseEvent('click', { bubbles: true, cancelable: true });
      link.dispatchEvent(clicar);
      expect(clicar.defaultPrevented).toBe(true);
    }
  });
});
