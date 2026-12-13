import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class CloudinaryService {

  private cloudName = 'pxixv4ha';
  private uploadPreset = 'videojuegos_upload';

  private url = `https://api.cloudinary.com/v1_1/${this.cloudName}/image/upload`;

  constructor(private http: HttpClient) {}

  subirImagen(imagen: File): Observable<{ secure_url: string }> {

    const datos = new FormData();

    datos.append('file', imagen);
    datos.append('upload_preset', this.uploadPreset);

    return this.http.post<{ secure_url: string }>(this.url, datos);
  }
}
