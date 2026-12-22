import { ComponentFixture, TestBed } from '@angular/core/testing';
import { environment } from '../../environments/environment';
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

  it('Comprar agora leva à lista de produtos', async () => {
    fixture.componentRef.setInput('estado', EstadoCarga.CARREGANDO);
    await fixture.whenStable();
    const link = elemento.querySelector('a.botao')!;
    expect(link.textContent).toBe('Comprar agora');
    expect(link.getAttribute('href')).toBe('/loja');
  });

  it('pede a foto ao backend com prioridade', async () => {
    fixture.componentRef.setInput('estado', EstadoCarga.CARREGANDO);
    await fixture.whenStable();
    const foto = elemento.querySelector('img')!;
    expect(foto.getAttribute('src')).toBe(`${environment.baseUrl}/imagens/topo.avif`);
    expect(foto.getAttribute('fetchpriority')).toBe('high');
    expect(foto.getAttribute('loading')).toBe('eager');
  });

  it('mantém o espaço e o texto quando a foto falha', async () => {
    fixture.componentRef.setInput('estado', EstadoCarga.PRONTO);
    await fixture.whenStable();
    const foto = elemento.querySelector('img')!;
    foto.dispatchEvent(new Event('error'));
    await fixture.whenStable();
    expect(foto.style.display).toBe('none');
    expect(elemento.querySelector('.foto')).not.toBeNull();
    expect(elemento.querySelector('h1')).not.toBeNull();
  });

  it('mantém o título e a foto quando as estatísticas falham', async () => {
    const tentarNovamente = vi.fn();
    fixture.componentInstance.tentarNovamente.subscribe(tentarNovamente);
    fixture.componentRef.setInput('estado', EstadoCarga.ERRO);
    await fixture.whenStable();
    expect(elemento.querySelector('h1')).not.toBeNull();
    expect(elemento.querySelector('img')!.style.display).toBe('');
    elemento.querySelector<HTMLButtonElement>('[role="alert"] button')!.click();
    expect(tentarNovamente).toHaveBeenCalledTimes(1);
  });
});
