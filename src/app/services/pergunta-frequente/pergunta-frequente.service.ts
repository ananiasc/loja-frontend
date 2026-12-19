import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { PerguntaFrequenteDto } from '../../interfaces/pergunta-frequente/pergunta-frequente.dto';
import { BaseService } from '../base/base.service';

@Injectable({
  providedIn: 'root',
})
export class PerguntaFrequenteService {
  private readonly apiUrl = `${environment.baseUrl}/api/perguntas-frequentes`;

  constructor(private readonly baseService: BaseService) {}

  listar(): Observable<PerguntaFrequenteDto[]> {
    return this.baseService.get<PerguntaFrequenteDto[]>(this.apiUrl);
  }
}
