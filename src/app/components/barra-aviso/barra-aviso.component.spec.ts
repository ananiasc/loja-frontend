import { TestBed } from '@angular/core/testing';
import { BarraAvisoComponent } from './barra-aviso.component';

describe('BarraAvisoComponent', () => {
  it('mostra o aviso até ser fechado', async () => {
    const fixture = TestBed.createComponent(BarraAvisoComponent);
    const elemento: HTMLElement = fixture.nativeElement;
    await fixture.whenStable();
    expect(elemento.querySelector('aside')!.textContent).toContain('20% off');

    elemento.querySelector<HTMLButtonElement>('[aria-label="Close announcement"]')!.click();
    await fixture.whenStable();
    expect(elemento.querySelector('aside')).toBeNull();
  });
});
