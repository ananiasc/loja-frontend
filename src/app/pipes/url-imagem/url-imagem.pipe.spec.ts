import { environment } from '../../environments/environment';
import { UrlImagemPipe } from './url-imagem.pipe';

describe('UrlImagemPipe', () => {
  it('põe o endereço da API antes do caminho da imagem', () => {
    expect(new UrlImagemPipe().transform('/imagens/marcas/prada.svg')).toBe(
      `${environment.baseUrl}/imagens/marcas/prada.svg`,
    );
  });
});
