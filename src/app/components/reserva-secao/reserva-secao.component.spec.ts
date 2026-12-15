import { TestBed } from '@angular/core/testing';
import { ReservaSecaoComponent } from './reserva-secao.component';

describe('ReservaSecaoComponent', () => {
  it('mostra o título da seção enquanto o conteúdo carrega', async () => {
    const fixture = TestBed.createComponent(ReservaSecaoComponent);
    fixture.componentRef.setInput('titulo', 'New Arrivals');
    await fixture.whenStable();
    const elemento: HTMLElement = fixture.nativeElement;
    expect(elemento.querySelector('h2')!.textContent).toBe('New Arrivals');
    expect(elemento.querySelector('[role="status"]')!.textContent).toContain(
      'Carregando New Arrivals',
    );
  });
});
