import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FalhaImagemDirective } from './falha-imagem.directive';

@Component({
  imports: [FalhaImagemDirective],
  template: `
    <img appFalhaImagem #imagem="falhaImagem" src="http://localhost/casual.avif" alt="" />
    @if (imagem.falhou()) {
      <span>Casual</span>
    }
  `,
})
class HospedeiroComponent {}

describe('FalhaImagemDirective', () => {
  let fixture: ComponentFixture<HospedeiroComponent>;
  let imagem: HTMLImageElement;

  const simularCarga = (complete: boolean, naturalWidth: number) => {
    Object.defineProperty(imagem, 'complete', { value: complete });
    Object.defineProperty(imagem, 'naturalWidth', { value: naturalWidth });
  };
  const alternativa = () => (fixture.nativeElement as HTMLElement).querySelector('span');

  beforeEach(() => {
    fixture = TestBed.createComponent(HospedeiroComponent);
    imagem = (fixture.nativeElement as HTMLElement).querySelector('img')!;
  });

  it('mantém a imagem enquanto ela carrega', async () => {
    simularCarga(false, 0);
    await fixture.whenStable();
    expect(imagem.style.display).toBe('');
    expect(alternativa()).toBeNull();
  });

  it('mantém a imagem que já tinha carregado', async () => {
    simularCarga(true, 295);
    await fixture.whenStable();
    expect(imagem.style.display).toBe('');
    expect(alternativa()).toBeNull();
  });

  it('esconde a imagem quando o carregamento falha', async () => {
    await fixture.whenStable();
    imagem.dispatchEvent(new Event('error'));
    await fixture.whenStable();
    expect(imagem.style.display).toBe('none');
    expect(alternativa()).not.toBeNull();
  });

  it('esconde a imagem que falhou antes da hidratação', async () => {
    simularCarga(true, 0);
    await fixture.whenStable();
    expect(imagem.style.display).toBe('none');
    expect(alternativa()).not.toBeNull();
  });
});
