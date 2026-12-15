import { TestBed } from '@angular/core/testing';
import { EstrelasComponent } from './estrelas.component';

describe('EstrelasComponent', () => {
  const renderizar = async (nota: number, showValue = false): Promise<HTMLElement> => {
    const fixture = TestBed.createComponent(EstrelasComponent);
    fixture.componentRef.setInput('nota', nota);
    fixture.componentRef.setInput('mostrarValor', showValue);
    await fixture.whenStable();
    return fixture.nativeElement;
  };

  it.each([
    [0, 0, 0],
    [3.5, 4, 1],
    [4.2, 4, 0],
    [5, 5, 0],
    [9, 5, 0],
  ])('nota %s desenha %s estrelas, %s pela metade', async (nota, estrelas, metades) => {
    const elemento = await renderizar(nota);
    expect(elemento.querySelectorAll('svg').length).toBe(estrelas);
    expect(elemento.querySelectorAll('.meia').length).toBe(metades);
  });

  it('descreve a nota e só mostra o número quando pedido', async () => {
    const semValor = await renderizar(4);
    expect(semValor.querySelector('[role="img"]')!.getAttribute('aria-label')).toBe('Nota 4 de 5');
    expect(semValor.querySelector('.valor')).toBeNull();
    expect((await renderizar(4, true)).querySelector('.valor')!.textContent).toBe('4,0/5');
  });

  it('usa vírgula decimal na descrição da nota', async () => {
    const elemento = await renderizar(3.5);
    expect(elemento.querySelector('[role="img"]')!.getAttribute('aria-label')).toBe(
      'Nota 3,5 de 5',
    );
  });
});
