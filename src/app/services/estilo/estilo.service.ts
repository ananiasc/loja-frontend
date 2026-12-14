import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { EstiloDto } from '../../interfaces/estilo/estilo.dto';
import { BaseService } from '../base/base.service';

@Injectable({
  providedIn: 'root',
})
export class EstiloService {
  private readonly apiUrl = `${environment.baseUrl}/api/estilos`;

  constructor(private readonly baseService: BaseService) {}

  listar(): Observable<EstiloDto[]> {
    return this.baseService.get<EstiloDto[]>(this.apiUrl);
  }
}
