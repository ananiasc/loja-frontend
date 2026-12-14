import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { LinkVazioDirective } from './link-vazio.directive';

@Component({
  imports: [LinkVazioDirective],
  template: `<a appLinkVazio>Shop</a>`,
})
class HospedeiroComponent {}

describe('LinkVazioDirective', () => {
  it('mantém o link focável e impede a navegação', async () => {
    const fixture = TestBed.createComponent(HospedeiroComponent);
    await fixture.whenStable();
    const link = (fixture.nativeElement as HTMLElement).querySelector('a')!;
    const clicar = new MouseEvent('click', { bubbles: true, cancelable: true });
    link.dispatchEvent(clicar);
    expect(link.getAttribute('href')).toBe('#');
    expect(clicar.defaultPrevented).toBe(true);
  });
});
