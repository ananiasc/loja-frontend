import { ComponentFixture, TestBed } from '@angular/core/testing';
import { environment } from '../../environments/environment';
import { EstadoCarga } from '../../interfaces/estado/estado-carga.enum';
import { FaixaMarcasComponent } from './faixa-marcas.component';

describe('FaixaMarcasComponent', () => {
  let fixture: ComponentFixture<FaixaMarcasComponent>;
  let elemento: HTMLElement;

  beforeEach(() => {
    fixture = TestBed.createComponent(FaixaMarcasComponent);
    fixture.componentRef.setInput('marcas', [
      { nome: 'Versace', slug: 'versace', logo: 'versace.svg' },
      { nome: 'Zara', slug: 'zara', logo: null },
    ]);
    elemento = fixture.nativeElement;
  });

  it('mostra o logo, ou o nome quando falta o logo', async () => {
    fixture.componentRef.setInput('estado', EstadoCarga.PRONTO);
    await fixture.whenStable();
    const [versace, zara] = Array.from(elemento.querySelectorAll('li'));
    const logo = versace.querySelector('img')!;
    expect(logo.getAttribute('src')).toBe(`${environment.baseUrl}/imagens/versace.svg`);
    expect(versace.querySelector('a')!.getAttribute('href')).toBe('/loja?marca=versace');
    expect(logo.alt).toBe('Versace');
    expect(zara.querySelector('img')).toBeNull();
    expect(zara.textContent!.trim()).toBe('Zara');
  });

  it('troca pelo nome o logo que falha', async () => {
    fixture.componentRef.setInput('estado', EstadoCarga.PRONTO);
    await fixture.whenStable();
    const versace = elemento.querySelector('li')!;
    const logo = versace.querySelector('img')!;
    expect(versace.textContent!.trim()).toBe('');
    logo.dispatchEvent(new Event('error'));
    await fixture.whenStable();
    expect(logo.style.display).toBe('none');
    expect(versace.textContent!.trim()).toBe('Versace');
  });

  it('pede para tentar de novo quando as marcas falham', async () => {
    const tentarNovamente = vi.fn();
    fixture.componentInstance.tentarNovamente.subscribe(tentarNovamente);
    fixture.componentRef.setInput('estado', EstadoCarga.ERRO);
    await fixture.whenStable();
    expect(elemento.querySelector('li')).toBeNull();
    elemento.querySelector<HTMLButtonElement>('[role="alert"] button')!.click();
    expect(tentarNovamente).toHaveBeenCalledTimes(1);
  });
});
