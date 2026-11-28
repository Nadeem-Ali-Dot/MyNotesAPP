import { Injectable, inject } from '@angular/core';
import {
  HttpClient,
  HttpParams
} from '@angular/common/http';

import { environment } from '../../../environments/environment';

import {
  Note,
  NoteInput,
  NoteStatus
} from '../models/models';

@Injectable({
  providedIn: 'root'
})
export class NoteService {

  private http = inject(HttpClient);
  private url = environment.apiUrl + '/notes';

  list(
    status: NoteStatus,
    search = '',
    categoryId: number | null = null
  ) {
    let params = new HttpParams()
      .set('status', status);

    if (search) {
      params = params.set('search', search);
    }

    if (categoryId !== null) {
      params = params.set('categoryId', categoryId);
    }

    return this.http.get<Note[]>(
      this.url, { params }
    );
  }

  get(id: number) {
    return this.http.get<Note>(
      `${this.url}/${id}`
    );
  }

  create(body: NoteInput) {
    return this.http.post<Note>(
      this.url, body
    );
  }

  update(id: number, body: NoteInput) {
    return this.http.put<Note>(
      `${this.url}/${id}`, body
    );
  }

  delete(id: number) {
    return this.http.delete<void>(
      `${this.url}/${id}`
    );
  }

  pin(id: number, value: boolean) {
    return this.http.patch<void>(
      `${this.url}/${id}/pin`,
      { value }
    );
  }

  archive(id: number, value: boolean) {
    return this.http.patch<void>(
      `${this.url}/${id}/archive`,
      { value }
    );
  }

  restore(id: number) {
    return this.http.patch<void>(
      `${this.url}/${id}/restore`,
      {}
    );
  }

  permanent(id: number) {
    return this.http.delete<void>(
      `${this.url}/${id}/permanent`
    );
  }
}