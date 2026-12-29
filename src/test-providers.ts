import { provideRouter } from '@angular/router';
import { provideLocalePtBr } from './app/providers/locale/locale.provider';

export default [provideLocalePtBr(), provideRouter([])];
