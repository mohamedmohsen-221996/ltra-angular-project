import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, shareReplay } from 'rxjs';

export interface ApiResponse<T = any> {
  code?: number;
  nameAr?: string;
  data: T;
  count?: number;
}

@Injectable({ providedIn: 'root' })
export class SiteDataService {
  private readonly data$ = this.http.get<Record<string, ApiResponse>>('/data/site-data.json').pipe(shareReplay(1));
  constructor(private http: HttpClient) {}
  load(): Observable<Record<string, ApiResponse>> { return this.data$; }
}