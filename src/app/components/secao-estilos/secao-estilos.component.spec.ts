import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Subject } from 'rxjs';
import { environment } from '../../environments/environment';
import { EstiloDto } from '../../interfaces/estilo/estilo.dto';
import { SecaoDto } from '../../interfaces/secao/secao.dto';
import { TipoSecao } from '../../interfaces/secao/tipo-secao.enum';
import { EstiloService } from '../../services/estilo/estilo.service';
import { SecaoEstilosComponent } from './secao-estilos.component';

const SECAO: SecaoDto = {
  slug: 'dress-style',
  titulo: 'Browse by dress style',
  tipo: TipoSecao.ESTILOS,
};

const ITENS: EstiloDto[] = [
  { nome: 'Casual', slug: 'casual', imagem: 'casual.avif' },
  { nome: 'Formal', slug: 'formal', imagem: null },
];

describe('SecaoEstilosComponent', () => {
  let fixture: ComponentFixture<SecaoEstilosComponent>;
  let elemento: HTMLElement;
  let resposta: Subject<EstiloDto[]>;
  const listar = vi.fn();

  const responder = async (itens: EstiloDto[]) => {
    resposta.next(itens);
    resposta.complete();
    await fixture.whenStable();
  };

  beforeEach(async () => {
    resposta = new Subject();
    listar.mockReset().mockImplementation(() => resposta);
    TestBed.configureTestingModule({
      providers: [{ provide: EstiloService, useValue: { listar } }],
    });
    fixture = TestBed.createComponent(SecaoEstilosComponent);
    fixture.componentRef.setInput('secao', SECAO);
    await fixture.whenStable();
    elemento = fixture.nativeElement;
  });

  it('mostra o título e o carregando antes da resposta', () => {
    expect(listar).toHaveBeenCalledExactlyOnceWith();
    expect(elemento.querySelector('h2')!.textContent).toBe('Browse by dress style');
    expect(elemento.querySelector('[role="status"]')).not.toBeNull();
  });

  it('lista os estilos e aceita imagem ausente', async () => {
    await responder(ITENS);
    const [casual, formal] = Array.from(elemento.querySelectorAll('li'));
    expect(casual.querySelector('h3')!.textContent).toBe('Casual');
    expect(casual.querySelector('a')!.getAttribute('href')).toBe('/loja?estilo=casual');
    expect(casual.querySelector('img')!.getAttribute('src')).toBe(
      `${environment.baseUrl}/imagens/casual.avif`,
    );
    expect(formal.querySelector('h3')!.textContent).toBe('Formal');
    expect(formal.querySelector('img')).toBeNull();
  });

  it('mantém só o nome do estilo quando a imagem falha', async () => {
    await responder(ITENS);
    const casual = elemento.querySelector('li')!;
    const imagem = casual.querySelector('img')!;
    imagem.dispatchEvent(new Event('error'));
    await fixture.whenStable();
    expect(imagem.style.display).toBe('none');
    expect(casual.querySelector('h3')!.textContent).toBe('Casual');
  });

  it('mostra o estado vazio', async () => {
    await responder([]);
    expect(elemento.textContent).toContain('Sem estilos no momento');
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
