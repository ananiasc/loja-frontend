import { TestBed } from '@angular/core/testing';
import { NewsletterComponent } from './newsletter.component';

describe('NewsletterComponent', () => {
  it('não mostra confirmação falsa', async () => {
    const fixture = TestBed.createComponent(NewsletterComponent);
    await fixture.whenStable();
    const elemento: HTMLElement = fixture.nativeElement;
    const antes = elemento.textContent;
    elemento.querySelector('input')!.value = 'ana@example.com';
    elemento.querySelector('button')!.click();
    await fixture.whenStable();
    expect(elemento.textContent).toBe(antes);
  });
});
