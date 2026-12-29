import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { MarcaDto } from '../../interfaces/marca/marca.dto';
import { BaseService } from '../base/base.service';

@Injectable({
  providedIn: 'root',
})
export class MarcaService {
  private readonly apiUrl = `${environment.baseUrl}/api/marcas`;

  constructor(private readonly baseService: BaseService) {}

  listar(): Observable<MarcaDto[]> {
    return this.baseService.get<MarcaDto[]>(this.apiUrl);
  }
}
