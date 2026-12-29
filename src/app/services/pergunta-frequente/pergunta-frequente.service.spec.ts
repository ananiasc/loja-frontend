import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { environment } from '../../environments/environment';
import { BaseService } from '../base/base.service';
import { PerguntaFrequenteService } from './pergunta-frequente.service';

describe('PerguntaFrequenteService', () => {
  it('busca as perguntas frequentes', () => {
    const corpo = [{ id: 1, pergunta: 'Prazo?', resposta: 'Cinco dias.' }];
    const get = vi.fn().mockReturnValue(of(corpo));
    const proximo = vi.fn();
    TestBed.configureTestingModule({
      providers: [{ provide: BaseService, useValue: { get } }],
    });
    TestBed.inject(PerguntaFrequenteService).listar().subscribe(proximo);
    expect(get).toHaveBeenCalledExactlyOnceWith(`${environment.baseUrl}/api/perguntas-frequentes`);
    expect(proximo).toHaveBeenCalledExactlyOnceWith(corpo);
  });
});
