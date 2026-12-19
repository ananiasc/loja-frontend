import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Subject } from 'rxjs';
import { PerguntaFrequenteDto } from '../../interfaces/pergunta-frequente/pergunta-frequente.dto';
import { PerguntaFrequenteService } from '../../services/pergunta-frequente/pergunta-frequente.service';
import { PerguntasFrequentesComponent } from './perguntas-frequentes.component';

const PERGUNTAS: PerguntaFrequenteDto[] = [
  { id: 1, pergunta: 'Qual é o prazo de entrega?', resposta: 'Aparece no carrinho.' },
  { id: 2, pergunta: 'Posso trocar?', resposta: 'Em até 30 dias.' },
];

describe('PerguntasFrequentesComponent', () => {
  let fixture: ComponentFixture<PerguntasFrequentesComponent>;
  let elemento: HTMLElement;
  let resposta: Subject<PerguntaFrequenteDto[]>;
  const listar = vi.fn();

  const responder = async (itens: PerguntaFrequenteDto[]) => {
    resposta.next(itens);
    resposta.complete();
    await fixture.whenStable();
  };

  beforeEach(async () => {
    resposta = new Subject();
    listar.mockReset().mockImplementation(() => resposta);
    TestBed.configureTestingModule({
      providers: [{ provide: PerguntaFrequenteService, useValue: { listar } }],
    });
    fixture = TestBed.createComponent(PerguntasFrequentesComponent);
    await fixture.whenStable();
    elemento = fixture.nativeElement;
  });

  it('lista as perguntas fechadas, que abrem para mostrar a resposta', async () => {
    expect(elemento.querySelector('[role="status"]')).not.toBeNull();
    await responder(PERGUNTAS);
    const itens = Array.from(elemento.querySelectorAll('details'));
    expect(itens.map((item) => item.querySelector('summary')!.textContent!.trim())).toEqual([
      'Qual é o prazo de entrega?',
      'Posso trocar?',
    ]);
    expect(itens.every((item) => !item.open)).toBe(true);
    expect(itens[1].querySelector('p')!.textContent).toBe('Em até 30 dias.');
  });

  it('mostra o estado vazio', async () => {
    await responder([]);
    expect(elemento.textContent).toContain('Sem perguntas frequentes no momento.');
  });

  it('se recupera do erro com Tentar novamente', async () => {
    resposta.error(new Error());
    await fixture.whenStable();
    resposta = new Subject();
    elemento.querySelector<HTMLButtonElement>('[role="alert"] button')!.click();
    await fixture.whenStable();
    await responder(PERGUNTAS);
    expect(listar).toHaveBeenCalledTimes(2);
    expect(elemento.querySelectorAll('details').length).toBe(2);
  });
});
