import { ComponentFixture, TestBed } from '@angular/core/testing';
import { convertToParamMap } from '@angular/router';
import { FiltroProdutoDto } from '../../interfaces/produto/filtro-produto.dto';
import { OpcoesFiltroDto } from '../../interfaces/produto/opcoes-filtro.dto';
import { lerFiltro } from '../../utils/filtro-url';
import { PainelFiltrosComponent } from './painel-filtros.component';

const OPCOES: OpcoesFiltroDto = {
  categorias: [
    { nome: 'Camisetas', slug: 'camisetas' },
    { nome: 'Jeans', slug: 'jeans' },
  ],
  estilos: [
    { nome: 'Casual', slug: 'casual' },
    { nome: 'Festa', slug: 'festa' },
  ],
  marcas: [
    { nome: 'Zara', slug: 'zara' },
    { nome: 'Gucci', slug: 'gucci' },
  ],
  cores: [
    { nome: 'Branco', hex: '#ffffff' },
    { nome: 'Preto', hex: '#000000' },
  ],
  tamanhos: ['P', 'M'],
  precoMinimo: 79.9,
  precoMaximo: 300,
};

describe('PainelFiltrosComponent', () => {
  let fixture: ComponentFixture<PainelFiltrosComponent>;
  let elemento: HTMLElement;
  const aplicar = vi.fn();

  const filtro = (parametros: Record<string, string | string[]> = {}): FiltroProdutoDto =>
    lerFiltro(convertToParamMap(parametros));
  const abrir = async (atual = filtro(), opcoes = OPCOES) => {
    fixture = TestBed.createComponent(PainelFiltrosComponent);
    fixture.componentRef.setInput('opcoes', opcoes);
    fixture.componentRef.setInput('filtro', atual);
    fixture.componentInstance.aplicar.subscribe(aplicar);
    await fixture.whenStable();
    elemento = fixture.nativeElement;
  };
  const botao = (nome: string) =>
    Array.from(elemento.querySelectorAll('button')).find(
      (item) => (item.getAttribute('aria-label') ?? item.textContent!.trim()) === nome,
    )!;
  const clicar = async (nome: string) => {
    botao(nome).click();
    await fixture.whenStable();
  };
  const mover = async (seletor: string, valor: string) => {
    const campo = elemento.querySelector<HTMLInputElement>(seletor)!;
    campo.value = valor;
    campo.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    return campo.value;
  };
  const marcados = () =>
    Array.from(elemento.querySelectorAll('[aria-pressed="true"], [aria-checked="true"]')).map(
      (item) => item.getAttribute('aria-label') ?? item.textContent!.trim(),
    );

  beforeEach(() => aplicar.mockReset());

  it('só entrega as escolhas ao clicar em Aplicar filtro', async () => {
    await abrir();
    for (const nome of ['Camisetas', 'Preto', 'Branco', 'M', 'Casual', 'Zara']) await clicar(nome);
    await mover('.minimo', '100');
    await mover('.maximo', '250');
    expect(aplicar).not.toHaveBeenCalled();
    await clicar('Aplicar filtro');
    expect(aplicar).toHaveBeenCalledExactlyOnceWith({
      ...filtro(),
      categoria: ['camisetas'],
      estilo: ['casual'],
      marca: ['zara'],
      cor: ['Preto', 'Branco'],
      tamanho: ['M'],
      precoMinimo: 100,
      precoMaximo: 250,
    });
  });

  it('abre com o filtro da URL marcado, sem diferenciar maiúsculas', async () => {
    await abrir(filtro({ categoria: 'jeans', cor: 'preto', tamanho: 'm', precoMinimo: '120' }));
    expect(marcados()).toEqual(['Jeans', 'Preto', 'M']);
    expect(elemento.querySelector<HTMLInputElement>('.minimo')!.value).toBe('120');
    expect(elemento.querySelector('.valores')!.textContent).toContain('R$\u00a0120');
  });

  it.each([
    ['categoria', 'Camisetas', 'Jeans', ['camisetas', 'jeans']],
    ['estilo', 'Casual', 'Festa', ['casual', 'festa']],
    ['marca', 'Zara', 'Gucci', ['zara', 'gucci']],
    ['cor', 'Branco', 'Preto', ['Branco', 'Preto']],
    ['tamanho', 'P', 'M', ['P', 'M']],
  ])('%s soma opções e o segundo clique desmarca', async (campo, primeira, segunda, valores) => {
    await abrir();
    await clicar(primeira);
    await clicar(segunda);
    expect(marcados()).toEqual([primeira, segunda]);
    await clicar('Aplicar filtro');
    expect(aplicar).toHaveBeenLastCalledWith({ ...filtro(), [campo]: valores });
    await clicar(primeira);
    expect(marcados()).toEqual([segunda]);
    await clicar(segunda);
    expect(marcados()).toEqual([]);
  });

  it('só a caixa marcada tem ícone', async () => {
    await abrir(filtro({ categoria: 'jeans' }));
    expect(botao('Jeans').getAttribute('role')).toBe('checkbox');
    expect(botao('Jeans').querySelector('app-icone')).not.toBeNull();
    expect(botao('Camisetas').getAttribute('aria-checked')).toBe('false');
    expect(botao('Camisetas').querySelector('app-icone')).toBeNull();
  });

  it('arredonda os limites do preço e não deixa os controles se cruzarem', async () => {
    await abrir();
    const minimo = elemento.querySelector<HTMLInputElement>('.minimo')!;
    expect([minimo.min, minimo.max]).toEqual(['79', '300']);
    await mover('.maximo', '150');
    expect(await mover('.minimo', '200')).toBe('150');
    expect(await mover('.maximo', '90')).toBe('150');
  });

  it('preço nas pontas não vira filtro', async () => {
    await abrir(filtro({ precoMinimo: '100', precoMaximo: '200' }));
    await mover('.minimo', '79');
    await mover('.maximo', '300');
    await clicar('Aplicar filtro');
    expect(aplicar).toHaveBeenCalledExactlyOnceWith(filtro());
  });

  it('descarta as escolhas não aplicadas quando o filtro muda', async () => {
    await abrir();
    await clicar('Preto');
    fixture.componentRef.setInput('filtro', filtro({ estilo: 'casual' }));
    await fixture.whenStable();
    expect(marcados()).toEqual(['Casual']);
  });

  it('bloqueia a 11ª cor', async () => {
    const cores = Array.from({ length: 11 }, (_, indice) => ({ nome: `C${indice}`, hex: '#000' }));
    const escolhidas = cores.slice(0, 10).map(({ nome }) => nome);
    await abrir(filtro({ cor: escolhidas }), { ...OPCOES, cores });
    expect(botao('C10').disabled).toBe(true);
    expect(botao('C0').disabled).toBe(false);
  });

  it('bloqueia a 11ª categoria', async () => {
    const categorias = Array.from({ length: 11 }, (_, indice) => ({
      nome: `Cat ${indice}`,
      slug: `cat-${indice}`,
    }));
    const escolhidas = categorias.slice(0, 10).map(({ slug }) => slug);
    await abrir(filtro({ categoria: escolhidas }), { ...OPCOES, categorias });
    expect(botao('Cat 10').disabled).toBe(true);
    expect(botao('Cat 0').disabled).toBe(false);
  });

  it('usa check escuro só nas cores claras', async () => {
    await abrir();
    expect(botao('Branco').classList).toContain('clara');
    expect(botao('Preto').classList).not.toContain('clara');
  });

  it('esconde o que não tem opção', async () => {
    await abrir(filtro(), {
      categorias: [],
      estilos: [],
      marcas: [],
      cores: [],
      tamanhos: [],
      precoMinimo: null,
      precoMaximo: null,
    });
    expect(elemento.querySelector('.grupo')).toBeNull();
    expect(botao('Aplicar filtro')).toBeDefined();
  });
});
