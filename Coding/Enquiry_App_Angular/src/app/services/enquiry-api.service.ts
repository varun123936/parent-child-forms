import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import {
  Category,
  CategoryPayload,
  Enquiry,
  EnquiryFilterRequest,
  EnquiryPayload,
  Status,
  StatusPayload
} from '../models/enquiry.models';

@Injectable({
  providedIn: 'root'
})
export class EnquiryApiService {
  private readonly baseUrl = this.resolveBaseUrl();

  constructor(private readonly http: HttpClient) {}

  filterEnquiries(payload: EnquiryFilterRequest): Observable<Enquiry[]> {
    return this.http
      .post<unknown>(`${this.baseUrl}/filter-enquiries`, payload)
      .pipe(map((response) => this.extractList<Enquiry>(response)));
  }

  getEnquiries(): Observable<Enquiry[]> {
    return this.http
      .get<unknown>(`${this.baseUrl}/get-enquiries`)
      .pipe(map((response) => this.extractList<Enquiry>(response)));
  }

  getEnquiryById(id: number): Observable<Enquiry | null> {
    return this.http
      .get<unknown>(`${this.baseUrl}/get-enquiry/${id}`)
      .pipe(map((response) => this.extractItem<Enquiry>(response)));
  }

  createEnquiry(payload: EnquiryPayload): Observable<Enquiry> {
    return this.http
      .post<unknown>(`${this.baseUrl}/create-enquiry`, payload)
      .pipe(map((response) => this.extractItem<Enquiry>(response) ?? payload));
  }

  updateEnquiry(id: number, payload: EnquiryPayload): Observable<Enquiry> {
    return this.http
      .put<unknown>(`${this.baseUrl}/update-enquiry/${id}`, payload)
      .pipe(map((response) => this.extractItem<Enquiry>(response) ?? { id, ...payload }));
  }

  deleteEnquiry(id: number): Observable<void> {
    return this.http.delete<unknown>(`${this.baseUrl}/delete-enquiry/${id}`).pipe(map(() => undefined));
  }

  getCategories(): Observable<Category[]> {
    return this.http
      .get<unknown>(`${this.baseUrl}/get-categories`)
      .pipe(map((response) => this.extractList<Category>(response)));
  }

  createCategory(payload: CategoryPayload): Observable<Category> {
    return this.http
      .post<unknown>(`${this.baseUrl}/create-category`, payload)
      .pipe(map((response) => this.extractItem<Category>(response) ?? payload));
  }

  updateCategory(id: number, payload: CategoryPayload): Observable<Category> {
    return this.http
      .put<unknown>(`${this.baseUrl}/update-category/${id}`, payload)
      .pipe(map((response) => this.extractItem<Category>(response) ?? { id, ...payload }));
  }

  deleteCategory(id: number): Observable<void> {
    return this.http.delete<unknown>(`${this.baseUrl}/delete-category/${id}`).pipe(map(() => undefined));
  }

  getStatuses(): Observable<Status[]> {
    return this.http
      .get<unknown>(`${this.baseUrl}/get-statuses`)
      .pipe(map((response) => this.extractList<Status>(response)));
  }

  createStatus(payload: StatusPayload): Observable<Status> {
    return this.http
      .post<unknown>(`${this.baseUrl}/create-status`, payload)
      .pipe(map((response) => this.extractItem<Status>(response) ?? payload));
  }

  updateStatus(id: number, payload: StatusPayload): Observable<Status> {
    return this.http
      .put<unknown>(`${this.baseUrl}/update-status/${id}`, payload)
      .pipe(map((response) => this.extractItem<Status>(response) ?? { id, ...payload }));
  }

  deleteStatus(id: number): Observable<void> {
    return this.http.delete<unknown>(`${this.baseUrl}/delete-status/${id}`).pipe(map(() => undefined));
  }

  private extractList<T>(response: unknown): T[] {
    if (Array.isArray(response)) {
      return response as T[];
    }

    if (!this.isRecord(response)) {
      return [];
    }

    const candidate = response['data'] ?? response['result'] ?? response['items'];
    return Array.isArray(candidate) ? (candidate as T[]) : [];
  }

  private extractItem<T>(response: unknown): T | null {
    if (!this.isRecord(response)) {
      return response === null || response === undefined ? null : (response as T);
    }

    const candidate = response['data'] ?? response['result'] ?? response['item'];
    return candidate === undefined ? (response as T) : (candidate as T);
  }

  private isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
  }

  private resolveBaseUrl(): string {
    const apiBaseUrl = environment.apiBaseUrl.trim().replace(/\/+$/, '');
    if (!apiBaseUrl) {
      // Fail fast when API host is not configured to avoid silent relative /api calls.
      throw new Error('Missing environment.apiBaseUrl configuration.');
    }

    return `${apiBaseUrl}/api/Enquiry`;
  }
}
