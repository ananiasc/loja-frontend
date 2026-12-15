import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Subject } from 'rxjs';
import { AvaliacaoDto } from '../../interfaces/avaliacao/avaliacao.dto';
import { SecaoDto } from '../../interfaces/secao/secao.dto';
import { TipoSecao } from '../../interfaces/secao/tipo-secao.enum';
import { AvaliacaoService } from '../../services/avaliacao/avaliacao.service';
import { SecaoAvaliacoesComponent } from './secao-avaliacoes.component';

const SECAO: SecaoDto = {
  slug: 'happy-customers',
  titulo: 'Our happy customers',
  tipo: TipoSecao.AVALIACOES,
};

const ITENS: AvaliacaoDto[] = [1, 2].map((id) => ({
  id,
  autor: 'Ana',
  nota: 5,
  verificado: id === 1,
  texto: 'Great',
}));

describe('SecaoAvaliacoesComponent', () => {
  let fixture: ComponentFixture<SecaoAvaliacoesComponent>;
  let elemento: HTMLElement;
  let resposta: Subject<AvaliacaoDto[]>;
  const listar = vi.fn();

  const responder = async (itens: AvaliacaoDto[]) => {
    resposta.next(itens);
    resposta.complete();
    await fixture.whenStable();
  };

  beforeEach(async () => {
    resposta = new Subject();
    listar.mockReset().mockImplementation(() => resposta);
    TestBed.configureTestingModule({
      providers: [{ provide: AvaliacaoService, useValue: { listar } }],
    });
    fixture = TestBed.createComponent(SecaoAvaliacoesComponent);
    fixture.componentRef.setInput('secao', SECAO);
    await fixture.whenStable();
    elemento = fixture.nativeElement;
  });

  it('mostra o título e o carregando antes da resposta', () => {
    expect(listar).toHaveBeenCalledExactlyOnceWith();
    expect(elemento.querySelector('h2')!.textContent).toBe('Our happy customers');
    expect(elemento.querySelector('[role="status"]')).not.toBeNull();
  });

  it('marca só os clientes verificados', async () => {
    await responder(ITENS);
    const [primeiro, segundo] = Array.from(elemento.querySelectorAll('li'));
    expect(primeiro.textContent).toContain('“Great”');
    expect(primeiro.querySelector('[aria-label="Cliente verificado"]')).not.toBeNull();
    expect(segundo.querySelector('[aria-label="Cliente verificado"]')).toBeNull();
  });

  it('as setas movem as avaliações e dão a volta nas duas pontas', async () => {
    await responder(ITENS);
    const trilho = elemento.querySelector('ul')!;
    const scrollTo = vi.fn();
    Object.defineProperties(trilho, {
      scrollTo: { value: scrollTo },
      scrollWidth: { value: 800 },
      clientWidth: { value: 400 },
    });
    Object.defineProperty(trilho.children[1], 'offsetLeft', { value: 400 });
    const anterior = elemento.querySelector<HTMLButtonElement>(
      '[aria-label="Avaliações anteriores"]',
    )!;
    const proximo = elemento.querySelector<HTMLButtonElement>(
      '[aria-label="Próximas avaliações"]',
    )!;

    proximo.click();
    expect(scrollTo).toHaveBeenLastCalledWith({ left: 400 });
    trilho.scrollLeft = 400;
    proximo.click();
    expect(scrollTo).toHaveBeenLastCalledWith({ left: 0 });
    trilho.scrollLeft = 0;
    anterior.click();
    expect(scrollTo).toHaveBeenLastCalledWith({ left: 400 });
  });

  it('mostra o estado vazio', async () => {
    await responder([]);
    expect(elemento.textContent).toContain('Sem avaliações no momento');
  });

  it('se recupera do erro com Tentar novamente', async () => {
    resposta.error(new Error());
    await fixture.whenStable();
    resposta = new Subject();
    elemento.querySelector<HTMLButtonElement>('[role="alert"] button')!.click();
    await fixture.whenStable();
    expect(elemento.querySelector('[role="alert"]')).toBeNull();
    expect(elemento.querySelector('[role="status"]')).not.toBeNull();
    await responder(ITENS);
    expect(elemento.querySelectorAll('li').length).toBe(ITENS.length);
  });

  it('cancela a requisição ao ser destruído', () => {
    expect(resposta.observed).toBe(true);
    fixture.destroy();
    expect(resposta.observed).toBe(false);
  });
});
