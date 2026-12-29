import { TestBed } from '@angular/core/testing';
import { environment } from '../../environments/environment';
import { ProdutoDto } from '../../interfaces/produto/produto.dto';
import { CardProdutoComponent } from './card-produto.component';

const PRODUTO: ProdutoDto = {
  id: 1,
  slug: 'skinny-fit-jeans',
  nome: 'Skinny Fit Jeans',
  descricao: null,
  preco: 240,
  precoOriginal: 260,
  percentualDesconto: 8,
  nota: 3.5,
  disponivel: true,
  imagem: '1.avif',
  categoria: { id: 1, nome: 'Jeans', slug: 'jeans' },
};

describe('CardProdutoComponent', () => {
  const renderizar = async (dados: Partial<ProdutoDto> = {}): Promise<HTMLElement> => {
    const fixture = TestBed.createComponent(CardProdutoComponent);
    fixture.componentRef.setInput('produto', { ...PRODUTO, ...dados });
    await fixture.whenStable();
    return fixture.nativeElement;
  };

  it('mostra nome, nota, preços e desconto', async () => {
    const elemento = await renderizar();
    expect(elemento.querySelector('h3')!.textContent!.trim()).toBe('Skinny Fit Jeans');
    expect(elemento.querySelector('.valor')!.textContent).toBe('3,5/5');
    expect(elemento.querySelector('.precos')!.textContent).toContain('R$\u00a0240');
    expect(elemento.querySelector('s')!.textContent).toBe('R$\u00a0260');
    expect(elemento.querySelector('.desconto')!.textContent).toBe('-8%');
  });

  it('leva à página do produto pelo slug', async () => {
    const link = (await renderizar()).querySelector('h3 a')!;
    expect(link.getAttribute('href')).toBe('/produto/skinny-fit-jeans');
  });

  it('carrega a imagem da API só quando necessário', async () => {
    const imagem = (await renderizar()).querySelector('img')!;
    expect(imagem.getAttribute('src')).toBe(`${environment.baseUrl}/imagens/1.avif`);
    expect(imagem.getAttribute('loading')).toBe('lazy');
  });

  it('fica com o fundo vazio quando a imagem falha', async () => {
    const elemento = await renderizar();
    const imagem = elemento.querySelector('img')!;
    imagem.dispatchEvent(new Event('error'));
    TestBed.tick();
    expect(imagem.style.display).toBe('none');
    expect(elemento.querySelector('.foto')).not.toBeNull();
    expect(elemento.querySelector('h3')!.textContent!.trim()).toBe('Skinny Fit Jeans');
  });

  it('mostra centavos só quando existem e omite o que o produto não tem', async () => {
    const elemento = await renderizar({
      preco: 79.9,
      precoOriginal: null,
      percentualDesconto: null,
      imagem: null,
    });
    expect(elemento.querySelector('.precos')!.textContent!.trim()).toBe('R$\u00a079,90');
    expect(elemento.querySelector('img, s, .desconto')).toBeNull();
  });
});
