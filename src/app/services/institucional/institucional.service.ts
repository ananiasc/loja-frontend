import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { InstitucionalDto } from '../../interfaces/institucional/institucional.dto';
import { BaseService } from '../base/base.service';

@Injectable({
  providedIn: 'root',
})
export class InstitucionalService {
  private readonly apiUrl = `${environment.baseUrl}/api/institucional`;

  constructor(private readonly baseService: BaseService) {}

  buscar(): Observable<InstitucionalDto> {
    return this.baseService.get<InstitucionalDto>(this.apiUrl);
  }
}
