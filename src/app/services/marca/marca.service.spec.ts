import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { environment } from '../../environments/environment';
import { BaseService } from '../base/base.service';
import { MarcaService } from './marca.service';

describe('MarcaService', () => {
  it('busca as marcas', () => {
    const corpo = [{ nome: 'Zara', slug: 'zara', logo: null }];
    const get = vi.fn().mockReturnValue(of(corpo));
    const proximo = vi.fn();
    TestBed.configureTestingModule({ providers: [{ provide: BaseService, useValue: { get } }] });
    TestBed.inject(MarcaService).listar().subscribe(proximo);
    expect(get).toHaveBeenCalledExactlyOnceWith(`${environment.baseUrl}/api/marcas`);
    expect(proximo).toHaveBeenCalledExactlyOnceWith(corpo);
  });
});
