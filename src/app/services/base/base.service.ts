import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { TEMPO_LIMITE_MS } from '../../utils/constants';

@Injectable({
  providedIn: 'root',
})
export class BaseService {
  constructor(private readonly http: HttpClient) {}

  get<T>(endpoint: string, params: Record<string, string | number> = {}): Observable<T> {
    return this.http.get<T>(endpoint, { params, timeout: TEMPO_LIMITE_MS });
  }
}
