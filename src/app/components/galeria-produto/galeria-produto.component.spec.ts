import { ComponentFixture, TestBed } from '@angular/core/testing';
import { environment } from '../../environments/environment';
import { GaleriaProdutoComponent } from './galeria-produto.component';

describe('GaleriaProdutoComponent', () => {
  let fixture: ComponentFixture<GaleriaProdutoComponent>;
  let elemento: HTMLElement;

  const renderizar = async (imagens: string[]) => {
    fixture.componentRef.setInput('imagens', imagens);
    await fixture.whenStable();
  };
  const principal = () => elemento.querySelector<HTMLImageElement>('.principal img');
  const miniaturas = () => Array.from(elemento.querySelectorAll<HTMLButtonElement>('li button'));

  beforeEach(async () => {
    fixture = TestBed.createComponent(GaleriaProdutoComponent);
    fixture.componentRef.setInput('nome', 'Camiseta');
    elemento = fixture.nativeElement;
    await renderizar(['frente.avif', 'costas.avif', 'modelo.avif']);
  });

  it('abre na primeira foto, com uma miniatura por foto', () => {
    expect(principal()!.getAttribute('src')).toBe(`${environment.baseUrl}/imagens/frente.avif`);
    expect(principal()!.getAttribute('alt')).toBe('Camiseta, foto 1 de 3');
    expect(miniaturas().map((botao) => botao.getAttribute('aria-pressed'))).toEqual([
      'true',
      'false',
      'false',
    ]);
  });

  it('a miniatura troca a foto grande', async () => {
    miniaturas()[2].click();
    await fixture.whenStable();
    expect(principal()!.getAttribute('src')).toBe(`${environment.baseUrl}/imagens/modelo.avif`);
    expect(miniaturas()[2].classList).toContain('escolhida');
  });

  it('volta para a primeira foto quando as fotos mudam', async () => {
    miniaturas()[1].click();
    await fixture.whenStable();
    await renderizar(['azul-frente.avif', 'azul-costas.avif']);
    expect(principal()!.getAttribute('src')).toBe(
      `${environment.baseUrl}/imagens/azul-frente.avif`,
    );
    expect(miniaturas().length).toBe(2);
  });

  it('sem fotos fica só o fundo, e uma foto dispensa as miniaturas', async () => {
    await renderizar([]);
    expect(principal()).toBeNull();
    expect(elemento.querySelector('.principal')).not.toBeNull();
    await renderizar(['frente.avif']);
    expect(principal()).not.toBeNull();
    expect(elemento.querySelector('ul')).toBeNull();
  });
});
