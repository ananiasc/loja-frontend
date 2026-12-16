import { Directive, ElementRef, afterNextRender, signal } from '@angular/core';

@Directive({
  selector: 'img[appFalhaImagem]',
  exportAs: 'falhaImagem',
  host: {
    '[style.display]': "falhou() ? 'none' : null",
    '(error)': 'falhou.set(true)',
  },
})
export class FalhaImagemDirective {
  readonly falhou = signal(false);

  constructor(elemento: ElementRef<HTMLImageElement>) {
    afterNextRender(() => {
      const { complete, naturalWidth } = elemento.nativeElement;
      if (complete && naturalWidth === 0) {
        this.falhou.set(true);
      }
    });
  }
}
