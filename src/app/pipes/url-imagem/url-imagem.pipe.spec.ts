import { environment } from '../../environments/environment';
import { UrlImagemPipe } from './url-imagem.pipe';

describe('UrlImagemPipe', () => {
  const pipe = new UrlImagemPipe();

  it('monta o endereço da imagem no backend a partir do nome', () => {
    expect(pipe.transform('prada.svg')).toBe(`${environment.baseUrl}/imagens/prada.svg`);
  });

  it('codifica o nome para não sair do caminho das imagens', () => {
    expect(pipe.transform('../a b?c#d.avif')).toBe(
      `${environment.baseUrl}/imagens/..%2Fa%20b%3Fc%23d.avif`,
    );
  });
});
