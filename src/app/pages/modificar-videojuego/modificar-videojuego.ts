import { Component } from '@angular/core';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { videojuegoService } from '../../videojuegos/services/videojuego';
import { CloudinaryService } from '../../services/cloudinary';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core';

@Component({
  selector: 'app-modificar-videojuego',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSelectModule,
    MatOptionModule
  ],
  standalone: true,
  templateUrl: './modificar-videojuego.html',
  styleUrl: './modificar-videojuego.css'
})
export class ModificarVideojuego {

  id: string = '';
  guardando = false;
  errorMensaje = '';

  imagenActual = '';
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
    private ruta: ActivatedRoute,
    private servicio: videojuegoService,
    private cloudinary: CloudinaryService,
    private router: Router
  ) {}

  ngOnInit() {
    this.id = this.ruta.snapshot.paramMap.get('id')!;

    this.servicio.getVideojuego(this.id).subscribe(videojuego => {

      this.imagenActual = videojuego.imagen;
      this.vistaPrevia = videojuego.imagen || null;

      this.formulario.patchValue({
        nombre: videojuego.nombre,
        genero: videojuego.genero,
        plataforma: videojuego.plataforma,
        precio: videojuego.precio,
        clasificacion: videojuego.clasificacion,
        descripcion: videojuego.descripcion
      });
    });
  }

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
    this.vistaPrevia = this.imagenActual || null;
    input.value = '';
    return;
  }

  if (archivo.size > 5 * 1024 * 1024) {
    this.errorMensaje = 'La imagen no puede superar los 5 MB.';
    this.imagenSeleccionada = null;
    this.vistaPrevia = this.imagenActual || null;
    input.value = '';
    return;
  }

  this.errorMensaje = '';
  this.imagenSeleccionada = archivo;

  this.vistaPrevia = URL.createObjectURL(archivo);
}

  modificar() {

  if (this.formulario.invalid) {
    this.formulario.markAllAsTouched();
    return;
  }

  if (!this.imagenSeleccionada && !this.imagenActual) {
    this.errorMensaje = 'Debés seleccionar una imagen para el videojuego.';
    return;
  }

  if (this.guardando) {
    return;
  }

  this.guardando = true;
  this.errorMensaje = '';

  if (this.imagenSeleccionada) {

    this.cloudinary.subirImagen(this.imagenSeleccionada).subscribe({
      next: respuesta => {
        this.guardarCambios(respuesta.secure_url);
      },
      error: error => {
        console.log('Error al subir la imagen:', error);
        this.errorMensaje = 'No se pudo subir la imagen. Intentá nuevamente.';
        this.guardando = false;
      }
    });

  } else {
    this.guardarCambios(this.imagenActual);
  }
}

  guardarCambios(imagen: string) {

    const videojuego = {
      nombre: this.formulario.value.nombre!,
      genero: this.formulario.value.genero!,
      plataforma: this.formulario.value.plataforma!,
      precio: this.formulario.value.precio!,
      clasificacion: this.formulario.value.clasificacion!,
      descripcion: this.formulario.value.descripcion!,
      imagen: imagen
    };

    this.servicio.modificarVideojuego(this.id, videojuego).subscribe({
      next: () => {
        alert('Videojuego modificado correctamente');
        this.router.navigate(['/videojuegos']);
      },
      error: error => {
        console.log('Error al modificar:', error);
        this.errorMensaje = 'No se pudo modificar el videojuego. Intentá nuevamente.';
        this.guardando = false;
      }
    });
  }
}