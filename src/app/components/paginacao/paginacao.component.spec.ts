import { TestBed } from '@angular/core/testing';
import { PaginacaoComponent } from './paginacao.component';

describe('PaginacaoComponent', () => {
  const renderizar = async (pagina: number, totalPaginas: number): Promise<HTMLElement> => {
    const fixture = TestBed.createComponent(PaginacaoComponent);
    fixture.componentRef.setInput('pagina', pagina);
    fixture.componentRef.setInput('totalPaginas', totalPaginas);
    fixture.componentRef.setInput('parametros', { estilo: 'casual', pagina });
    await fixture.whenStable();
    return fixture.nativeElement;
  };
  const numeros = (elemento: HTMLElement) =>
    Array.from(elemento.querySelectorAll('li')).map((li) => li.textContent!.trim());

  it.each([
    [0, 3, ['1', '2', '3']],
    [2, 5, ['1', '2', '3', '4', '5']],
    [0, 10, ['1', '2', '3', '…', '10']],
    [4, 10, ['1', '…', '4', '5', '6', '…', '10']],
    [9, 10, ['1', '…', '8', '9', '10']],
  ])('na página %i de %i mostra %o', async (pagina, total, esperado) => {
    expect(numeros(await renderizar(pagina, total))).toEqual(esperado);
  });

  it('mantém os filtros nos links e marca a página atual', async () => {
    const elemento = await renderizar(1, 3);
    const hrefs = Array.from(elemento.querySelectorAll('a')).map((a) => a.getAttribute('href'));
    expect(hrefs).toEqual([
      '/?estilo=casual',
      '/?estilo=casual',
      '/?estilo=casual&pagina=1',
      '/?estilo=casual&pagina=2',
      '/?estilo=casual&pagina=2',
    ]);
    expect(elemento.querySelector('[aria-current="page"]')!.textContent!.trim()).toBe('2');
  });

  it('nas pontas não há link para Anterior nem Próxima', async () => {
    const primeira = await renderizar(0, 2);
    expect(primeira.querySelector('[rel="prev"]')).toBeNull();
    expect(primeira.querySelector('[rel="next"]')).not.toBeNull();
    const ultima = await renderizar(1, 2);
    expect(ultima.querySelector('[rel="prev"]')).not.toBeNull();
    expect(ultima.querySelector('[rel="next"]')).toBeNull();
  });
});
