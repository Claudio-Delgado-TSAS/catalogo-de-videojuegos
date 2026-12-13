import { Directive, HostListener, Renderer2, Inject } from '@angular/core';
import { DOCUMENT } from '@angular/common';

@Directive({
  selector: '[appModoOscuro]',
  standalone: true
})
export class ModoOscuro {

  constructor(
    private renderer: Renderer2,
    @Inject(DOCUMENT) private documento: Document
  ) {}

  @HostListener('click')
  cambiarModo() {

    const estaOscuro = this.documento.body.classList.contains('modo-oscuro');

    if (estaOscuro) {
      this.renderer.removeClass(this.documento.body, 'modo-oscuro');
    } else {
      this.renderer.addClass(this.documento.body, 'modo-oscuro');
    }
  }
}