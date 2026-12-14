import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { AvaliacaoDto } from '../../interfaces/avaliacao/avaliacao.dto';
import { BaseService } from '../base/base.service';

@Injectable({
  providedIn: 'root',
})
export class AvaliacaoService {
  private readonly apiUrl = `${environment.baseUrl}/api/avaliacoes`;

  constructor(private readonly baseService: BaseService) {}

  listar(): Observable<AvaliacaoDto[]> {
    return this.baseService.get<AvaliacaoDto[]>(this.apiUrl);
  }
}
