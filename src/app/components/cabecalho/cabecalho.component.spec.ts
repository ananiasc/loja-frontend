import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { ProdutoService } from '../../services/produto/produto.service';
import { CabecalhoComponent } from './cabecalho.component';

describe('CabecalhoComponent', () => {
  let fixture: ComponentFixture<CabecalhoComponent>;
  let botaoMenu: HTMLButtonElement;
  let botaoBusca: HTMLButtonElement;
  let menu: HTMLElement;
  let busca: HTMLElement;
  let elemento: HTMLElement;
  const buscarOpcoesFiltro = vi.fn();

  const clicar = async (botao: HTMLButtonElement) => {
    botao.click();
    await fixture.whenStable();
  };
  const apertarEscape = async (alvo: HTMLElement) => {
    alvo.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await fixture.whenStable();
  };

  beforeEach(async () => {
    buscarOpcoesFiltro
      .mockReset()
      .mockReturnValue(of({ categorias: [{ nome: 'Camisetas', slug: 'camisetas' }] }));
    TestBed.configureTestingModule({
      providers: [{ provide: ProdutoService, useValue: { buscarOpcoesFiltro } }],
    });
    fixture = TestBed.createComponent(CabecalhoComponent);
    await fixture.whenStable();
    elemento = fixture.nativeElement;
    botaoMenu = elemento.querySelector('[aria-controls="menu-principal"]')!;
    botaoBusca = elemento.querySelector('[aria-controls="busca"]')!;
    menu = elemento.querySelector('#menu-principal')!;
    busca = elemento.querySelector('#busca')!;
  });

  it('abre o menu e fecha com Escape', async () => {
    await clicar(botaoMenu);
    expect(botaoMenu.getAttribute('aria-expanded')).toBe('true');
    expect(botaoMenu.getAttribute('aria-label')).toBe('Fechar menu');
    expect(menu.classList).toContain('aberto');

    await apertarEscape(botaoMenu);
    expect(botaoMenu.getAttribute('aria-expanded')).toBe('false');
    expect(menu.classList).not.toContain('aberto');
  });

  it('fecha o menu no segundo clique', async () => {
    await clicar(botaoMenu);
    await clicar(botaoMenu);
    expect(menu.classList).not.toContain('aberto');
  });

  it('mantém só um painel aberto por vez', async () => {
    await clicar(botaoMenu);
    await clicar(botaoBusca);
    expect(busca.classList).toContain('aberto');
    expect(menu.classList).not.toContain('aberto');

    await clicar(botaoMenu);
    expect(busca.classList).not.toContain('aberto');
    expect(menu.classList).toContain('aberto');
  });

  const link = (nome: string) =>
    Array.from(elemento.querySelectorAll('a')).find((a) => a.textContent!.trim() === nome)!;
  const botaoLoja = () =>
    elemento.querySelector<HTMLButtonElement>('[aria-controls="menu-categorias"]')!;

  it('o logo leva ao início e fecha o menu aberto', async () => {
    const logo = elemento.querySelector<HTMLAnchorElement>('.logo')!;
    expect(logo.getAttribute('href')).toBe('/');
    expect(logo.getAttribute('aria-label')).toBe('Loja, início');
    await clicar(botaoMenu);
    logo.click();
    await fixture.whenStable();
    expect(menu.classList).not.toContain('aberto');
  });

  it('leva a promoções, novidades e marcas', () => {
    expect(link('Promoções').getAttribute('href')).toBe('/loja?promocao=true');
    expect(link('Novidades').getAttribute('href')).toBe('/loja?ordem=MAIS_RECENTES');
    expect(link('Marcas').getAttribute('href')).toBe('/marcas');
  });

  it('Loja abre as categorias, buscadas só na primeira vez', async () => {
    expect(buscarOpcoesFiltro).not.toHaveBeenCalled();
    await clicar(botaoLoja());
    expect(botaoLoja().getAttribute('aria-expanded')).toBe('true');
    expect(link('Ver tudo').getAttribute('href')).toBe('/loja');
    expect(link('Camisetas').getAttribute('href')).toBe('/loja?categoria=camisetas');
    await clicar(botaoLoja());
    await clicar(botaoLoja());
    expect(buscarOpcoesFiltro).toHaveBeenCalledTimes(1);
  });

  it('as categorias fecham com Escape e com clique fora', async () => {
    await clicar(botaoLoja());
    await apertarEscape(botaoLoja());
    expect(botaoLoja().getAttribute('aria-expanded')).toBe('false');
    await clicar(botaoLoja());
    document.body.click();
    await fixture.whenStable();
    expect(botaoLoja().getAttribute('aria-expanded')).toBe('false');
  });

  it('se as categorias falham, avisa, mantém Ver tudo e tenta de novo ao reabrir', async () => {
    buscarOpcoesFiltro.mockReturnValueOnce(throwError(() => new Error()));
    await clicar(botaoLoja());
    expect(elemento.querySelector('[role="alert"]')).not.toBeNull();
    expect(link('Ver tudo')).toBeDefined();
    await clicar(botaoLoja());
    await clicar(botaoLoja());
    expect(elemento.querySelector('[role="alert"]')).toBeNull();
    expect(link('Camisetas')).toBeDefined();
  });

  it('a busca leva à lista e ignora texto em branco', async () => {
    const navegar = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const campo = busca.querySelector('input')!;
    const enviar = () =>
      busca.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    campo.value = '   ';
    enviar();
    expect(navegar).not.toHaveBeenCalled();
    campo.value = ' polo azul ';
    enviar();
    expect(navegar).toHaveBeenCalledExactlyOnceWith(['/loja'], {
      queryParams: { busca: 'polo azul' },
    });
  });
});
