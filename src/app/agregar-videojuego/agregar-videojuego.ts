
import { Component } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { videojuegoService } from '../videojuegos/services/videojuego';
import { CloudinaryService } from '../services/cloudinary';
import { Router, RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core';

@Component({
  selector: 'app-agregar-videojuego',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    RouterModule,
    MatSelectModule,
    MatOptionModule
  ],
  standalone: true,
  templateUrl: './agregar-videojuego.html',
  styleUrl: './agregar-videojuego.css'
})
export class AgregarVideojuego {

  guardando = false;
  errorMensaje = '';

  imagenSeleccionada: File | null = null;
  vistaPrevia: string | null = null;

  formulario = new FormGroup({
    nombre: new FormControl('', Validators.required),
    genero: new FormControl('', Validators.required),
    plataforma: new FormControl('', Validators.required),
    precio: new FormControl(0, [
      Validators.required,
      Validators.min(0)
    ]),
    clasificacion: new FormControl('', Validators.required),
    descripcion: new FormControl('', Validators.required)
  });

  constructor(
    private servicio: videojuegoService,
    private cloudinary: CloudinaryService,
    private router: Router
  ) {}

  seleccionarImagen(evento: Event) {

    const input = evento.target as HTMLInputElement;
    const archivo = input.files?.[0];

    if (!archivo) {
      return;
    }

    const formatosPermitidos = ['image/jpeg', 'image/png', 'image/webp'];

    if (!formatosPermitidos.includes(archivo.type)) {
      this.errorMensaje = 'El formato debe ser JPG, PNG o WebP.';
      this.imagenSeleccionada = null;
      this.vistaPrevia = null;
      input.value = '';
      return;
    }

    if (archivo.size > 5 * 1024 * 1024) {
      this.errorMensaje = 'La imagen no puede superar los 5 MB.';
      this.imagenSeleccionada = null;
      this.vistaPrevia = null;
      input.value = '';
      return;
    }

    this.errorMensaje = '';
    this.imagenSeleccionada = archivo;

    // Mostrar inmediatamente la imagen seleccionada
    this.vistaPrevia = URL.createObjectURL(archivo);
  }

  guardar() {

    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    if (!this.imagenSeleccionada) {
      this.errorMensaje = 'Tenés que seleccionar una imagen.';
      return;
    }

    if (this.guardando) {
      return;
    }

    this.guardando = true;
    this.errorMensaje = '';

    this.cloudinary.subirImagen(this.imagenSeleccionada).subscribe({
      next: respuesta => {

        const videojuego = {
          nombre: this.formulario.value.nombre!,
          genero: this.formulario.value.genero!,
          plataforma: this.formulario.value.plataforma!,
          precio: this.formulario.value.precio!,
          clasificacion: this.formulario.value.clasificacion!,
          descripcion: this.formulario.value.descripcion!,
          imagen: respuesta.secure_url
        };

        this.servicio.agregarVideojuego(videojuego).subscribe({
          next: () => {
            alert('Videojuego agregado correctamente');
            this.router.navigate(['/videojuegos']);
          },
          error: error => {
            console.log('Error al agregar:', error);
            this.errorMensaje = 'No se pudo agregar el videojuego.';
            this.guardando = false;
          }
        });
      },
      error: error => {
        console.log('Error al subir la imagen:', error);
        this.errorMensaje = 'No se pudo subir la imagen. Intentá nuevamente.';
        this.guardando = false;
      }
    });
  }
}