import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EstadoCarga } from '../../interfaces/estado/estado-carga.enum';
import { TopoComponent } from './topo.component';

describe('TopoComponent', () => {
  let fixture: ComponentFixture<TopoComponent>;
  let elemento: HTMLElement;

  beforeEach(() => {
    fixture = TestBed.createComponent(TopoComponent);
    fixture.componentRef.setInput('estatisticas', [
      { valor: '200+', rotulo: 'International Brands' },
      { valor: '2,000+', rotulo: 'High-Quality Products' },
    ]);
    elemento = fixture.nativeElement;
  });

  it('lista as estatísticas da loja', async () => {
    fixture.componentRef.setInput('estado', EstadoCarga.PRONTO);
    await fixture.whenStable();
    const itens = Array.from(elemento.querySelectorAll('li'));
    expect(itens.map((item) => item.querySelector('strong')!.textContent)).toEqual([
      '200+',
      '2,000+',
    ]);
    expect(itens[0].textContent).toContain('International Brands');
  });

  it('mantém o título e a foto quando as estatísticas falham', async () => {
    const tentarNovamente = vi.fn();
    fixture.componentInstance.tentarNovamente.subscribe(tentarNovamente);
    fixture.componentRef.setInput('estado', EstadoCarga.ERRO);
    await fixture.whenStable();
    expect(elemento.querySelector('h1')).not.toBeNull();
    expect(elemento.querySelector('img')!.getAttribute('src')).toContain('/images/topo.avif');
    elemento.querySelector<HTMLButtonElement>('[role="alert"] button')!.click();
    expect(tentarNovamente).toHaveBeenCalledTimes(1);
  });
});
