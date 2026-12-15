import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EstadoCarga } from '../../interfaces/estado/estado-carga.enum';
import { AvisoEstadoComponent } from './aviso-estado.component';

describe('AvisoEstadoComponent', () => {
  let fixture: ComponentFixture<AvisoEstadoComponent>;
  let elemento: HTMLElement;

  const mostrar = async (estado: EstadoCarga) => {
    fixture.componentRef.setInput('estado', estado);
    await fixture.whenStable();
  };

  beforeEach(() => {
    fixture = TestBed.createComponent(AvisoEstadoComponent);
    fixture.componentRef.setInput('assunto', 'produtos');
    elemento = fixture.nativeElement;
  });

  it('anuncia o carregamento', async () => {
    await mostrar(EstadoCarga.CARREGANDO);
    expect(elemento.querySelector('[role="status"]')!.textContent).toContain('Carregando produtos');
  });

  it('anuncia o erro e pede para tentar de novo', async () => {
    const tentarNovamente = vi.fn();
    fixture.componentInstance.tentarNovamente.subscribe(tentarNovamente);
    await mostrar(EstadoCarga.ERRO);
    const alerta = elemento.querySelector('[role="alert"]')!;
    expect(alerta.textContent).toContain('Não foi possível carregar produtos.');
    alerta.querySelector('button')!.click();
    expect(tentarNovamente).toHaveBeenCalledTimes(1);
  });

  it('explica o estado vazio sem botão de tentar de novo', async () => {
    await mostrar(EstadoCarga.VAZIO);
    expect(elemento.textContent).toContain('Sem produtos no momento.');
    expect(elemento.querySelector('button')).toBeNull();
  });

  it('não mostra nada quando o conteúdo está pronto', async () => {
    await mostrar(EstadoCarga.PRONTO);
    expect(elemento.textContent!.trim()).toBe('');
  });
});
