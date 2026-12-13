import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ModoOscuro } from './directives/modo-oscuro';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, ModoOscuro],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('2do-parcial-practica-entrega-final');
}