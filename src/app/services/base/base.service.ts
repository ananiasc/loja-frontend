import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { TEMPO_LIMITE_MS } from '../../utils/constants';

type Parametros = Record<string, string | number | boolean | string[]>;

@Injectable({
  providedIn: 'root',
})
export class BaseService {
  constructor(private readonly http: HttpClient) {}

  get<T>(endpoint: string, params: Parametros = {}): Observable<T> {
    return this.http.get<T>(endpoint, { params, timeout: TEMPO_LIMITE_MS });
  }
}
