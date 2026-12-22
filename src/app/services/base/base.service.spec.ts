import { HttpErrorResponse, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { BaseService } from './base.service';

describe('BaseService', () => {
  let service: BaseService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(BaseService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('busca com os parâmetros e o limite de 10 segundos', () => {
    const proximo = vi.fn();
    service.get<string[]>('/items', { limite: 4 }).subscribe(proximo);
    const requisicao = http.expectOne('/items?limite=4');
    expect(requisicao.request.method).toBe('GET');
    expect(requisicao.request.timeout).toBe(10_000);
    requisicao.flush(['a']);
    expect(proximo).toHaveBeenCalledExactlyOnceWith(['a']);
  });

  it('entrega a falha a quem se inscreveu', () => {
    const erro = vi.fn();
    service.get('/items').subscribe({ error: erro });
    http.expectOne('/items').flush('', { status: 503, statusText: 'Unavailable' });
    expect((erro.mock.calls[0][0] as HttpErrorResponse).status).toBe(503);
  });

  it('repete o parâmetro que é lista', () => {
    service.get('/items', { cor: ['Preto', 'Azul claro'], promocao: true }).subscribe();
    http.expectOne('/items?cor=Preto&cor=Azul%20claro&promocao=true').flush([]);
  });
});
