import { Directive } from '@angular/core';

@Directive({
  selector: 'a[appLinkVazio]',
  host: {
    href: '#',
    '(click)': '$event.preventDefault()',
  },
})
export class LinkVazioDirective {}
