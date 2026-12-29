import { RESPONSE_INIT } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { NaoEncontradoComponent } from './nao-encontrado.component';

describe('NaoEncontradoComponent', () => {
  let respostaInicial: { status?: number };

  beforeEach(() => {
    respostaInicial = {};
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: RESPONSE_INIT, useValue: respostaInicial }],
    });
  });

  it('mostra a mensagem, responde 404 e muda o título da aba', async () => {
    const fixture = TestBed.createComponent(NaoEncontradoComponent);
    await fixture.whenStable();
    const elemento: HTMLElement = fixture.nativeElement;
    expect(elemento.querySelector('h1')!.textContent!.trim()).toBe('Página não encontrada');
    expect(respostaInicial.status).toBe(404);
    expect(TestBed.inject(Title).getTitle()).toBe('Página não encontrada');
  });

  it('leva de volta ao início', async () => {
    const fixture = TestBed.createComponent(NaoEncontradoComponent);
    await fixture.whenStable();
    const link: HTMLAnchorElement = fixture.nativeElement.querySelector('a.voltar');
    expect(link.getAttribute('href')).toBe('/');
    expect(link.textContent!.trim()).toBe('Voltar para o início');
  });
});
