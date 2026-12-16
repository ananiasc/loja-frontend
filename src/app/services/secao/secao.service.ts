import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { ProdutoDto } from '../../interfaces/produto/produto.dto';
import { SecaoDto } from '../../interfaces/secao/secao.dto';
import { LIMITE_PRODUTOS_SECAO } from '../../utils/constants';
import { BaseService } from '../base/base.service';

@Injectable({
  providedIn: 'root',
})
export class SecaoService {
  private readonly apiUrl = `${environment.baseUrl}/api/secoes`;

  constructor(private readonly baseService: BaseService) {}

  listar(): Observable<SecaoDto[]> {
    return this.baseService.get<SecaoDto[]>(this.apiUrl);
  }

  listarProdutos(slug: string, limite = LIMITE_PRODUTOS_SECAO): Observable<ProdutoDto[]> {
    return this.baseService.get<ProdutoDto[]>(
      `${this.apiUrl}/${encodeURIComponent(slug)}/produtos`,
      { limite },
    );
  }
}
