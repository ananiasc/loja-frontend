import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { AppComponent } from './app.component';
import { routes } from './app.routes';

describe('AppComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter(routes), provideHttpClient(), provideHttpClientTesting()],
    });
  });

  it('contém só o router-outlet', () => {
    const elemento: HTMLElement = TestBed.createComponent(AppComponent).nativeElement;
    expect(Array.from(elemento.children).map(({ tagName }) => tagName)).toEqual(['ROUTER-OUTLET']);
  });

  it('abre a homepage dentro do layout', async () => {
    const harness = await RouterTestingHarness.create('/');
    const layout = harness.fixture.nativeElement.querySelector('app-layout') as HTMLElement;
    expect(layout.querySelector('main app-homepage h1')).not.toBeNull();
  });

  it('abre a página do produto pelo slug, dentro do layout', async () => {
    const harness = await RouterTestingHarness.create('/produto/camiseta');
    const layout = harness.fixture.nativeElement.querySelector('app-layout') as HTMLElement;
    expect(layout.querySelector('main app-pagina-produto')).not.toBeNull();
  });

  it('endereço desconhecido mostra a página não encontrada dentro do layout', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/unknown');
    const layout: HTMLElement = harness.fixture.nativeElement;
    expect(layout.querySelector('main app-nao-encontrado h1')!.textContent!.trim()).toBe(
      'Página não encontrada',
    );
  });

  it.each([
    ['/loja?estilo=casual', 'app-pagina-listagem'],
    ['/marcas', 'app-pagina-marcas'],
  ])('%s abre dentro do layout', async (endereco, pagina) => {
    const harness = await RouterTestingHarness.create(endereco);
    const layout: HTMLElement = harness.fixture.nativeElement;
    expect(layout.querySelector(`app-layout main ${pagina}`)).not.toBeNull();
  });
});
