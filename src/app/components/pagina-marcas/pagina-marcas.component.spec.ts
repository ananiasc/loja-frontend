import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Subject } from 'rxjs';
import { environment } from '../../environments/environment';
import { MarcaDto } from '../../interfaces/marca/marca.dto';
import { MarcaService } from '../../services/marca/marca.service';
import { PaginaMarcasComponent } from './pagina-marcas.component';

describe('PaginaMarcasComponent', () => {
  let fixture: ComponentFixture<PaginaMarcasComponent>;
  let elemento: HTMLElement;
  let resposta: Subject<MarcaDto[]>;

  const responder = async (marcas: MarcaDto[]) => {
    resposta.next(marcas);
    await fixture.whenStable();
  };

  beforeEach(async () => {
    resposta = new Subject();
    TestBed.configureTestingModule({
      providers: [{ provide: MarcaService, useValue: { listar: () => resposta } }],
    });
    fixture = TestBed.createComponent(PaginaMarcasComponent);
    await fixture.whenStable();
    elemento = fixture.nativeElement;
  });

  it('mostra logo svg, logo png ou nome, cada um levando à lista da marca', async () => {
    expect(elemento.querySelector('[role="status"]')).not.toBeNull();
    await responder([
      { nome: 'Versace', slug: 'versace', logo: 'versace.svg' },
      { nome: 'Prada', slug: 'prada', logo: 'prada.png' },
      { nome: 'Zara', slug: 'zara', logo: null },
    ]);
    const links = Array.from(elemento.querySelectorAll('ul a'));
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '/loja?marca=versace',
      '/loja?marca=prada',
      '/loja?marca=zara',
    ]);
    const logos = links.map((link) => link.querySelector('img'));
    expect(logos.map((logo) => logo?.getAttribute('src'))).toEqual([
      `${environment.baseUrl}/imagens/versace.svg`,
      `${environment.baseUrl}/imagens/prada.png`,
      undefined,
    ]);
    expect(logos[0]!.alt).toBe('Versace');
    expect(links[2].textContent!.trim()).toBe('Zara');
  });

  it('explica quando não há marcas', async () => {
    await responder([]);
    expect(elemento.textContent).toContain('Sem marcas no momento');
  });

  it('se recupera do erro com Tentar novamente', async () => {
    resposta.error(new Error());
    await fixture.whenStable();
    resposta = new Subject();
    elemento.querySelector<HTMLButtonElement>('[role="alert"] button')!.click();
    await responder([{ nome: 'Zara', slug: 'zara', logo: null }]);
    expect(elemento.querySelectorAll('ul a').length).toBe(1);
  });
});
