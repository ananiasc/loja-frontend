import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CabecalhoComponent } from './cabecalho.component';

describe('CabecalhoComponent', () => {
  let fixture: ComponentFixture<CabecalhoComponent>;
  let botaoMenu: HTMLButtonElement;
  let botaoBusca: HTMLButtonElement;
  let menu: HTMLElement;
  let busca: HTMLElement;

  const clicar = async (botao: HTMLButtonElement) => {
    botao.click();
    await fixture.whenStable();
  };
  const apertarEscape = async (alvo: HTMLElement) => {
    alvo.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await fixture.whenStable();
  };

  beforeEach(async () => {
    fixture = TestBed.createComponent(CabecalhoComponent);
    await fixture.whenStable();
    const elemento: HTMLElement = fixture.nativeElement;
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
});
