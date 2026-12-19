import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { AvaliacaoProdutoDto } from '../../interfaces/avaliacao/avaliacao-produto.dto';
import { OrdemAvaliacao } from '../../interfaces/avaliacao/ordem-avaliacao.enum';
import { PaginaDto } from '../../interfaces/pagina/pagina.dto';
import { ProdutoDetalheDto } from '../../interfaces/produto/produto-detalhe.dto';
import { ProdutoDto } from '../../interfaces/produto/produto.dto';
import { AVALIACOES_POR_PAGINA } from '../../utils/constants';
import { BaseService } from '../base/base.service';

@Injectable({
  providedIn: 'root',
})
export class ProdutoService {
  private readonly apiUrl = `${environment.baseUrl}/api/produtos/slug`;

  constructor(private readonly baseService: BaseService) {}

  buscar(slug: string): Observable<ProdutoDetalheDto> {
    return this.baseService.get<ProdutoDetalheDto>(this.url(slug));
  }

  listarAvaliacoes(
    slug: string,
    ordem: OrdemAvaliacao,
    pagina: number,
    tamanho = AVALIACOES_POR_PAGINA,
  ): Observable<PaginaDto<AvaliacaoProdutoDto>> {
    return this.baseService.get<PaginaDto<AvaliacaoProdutoDto>>(`${this.url(slug)}/avaliacoes`, {
      ordem,
      pagina,
      tamanho,
    });
  }

  listarRelacionados(slug: string): Observable<ProdutoDto[]> {
    return this.baseService.get<ProdutoDto[]>(`${this.url(slug)}/relacionados`);
  }

  private url(slug: string): string {
    return `${this.apiUrl}/${encodeURIComponent(slug)}`;
  }
}
