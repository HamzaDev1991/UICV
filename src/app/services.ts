import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../environments/environment';


export type PostedWithin = 'day' | 'week' | 'month' | 'year';

export interface CvAnalysis {
  fullName: string | null;
  title: string | null;
  summary: string;
  skills: string[];
  yearsOfExperience: number | null;
  seniorityLevel: string | null;
  suggestedJobTitles: string[];
  preferredIndustries: string[];
  keywords: string[];
}

export interface JobResult {
  sourceType?: string;
  title: string | null;
  company: string | null;
  location: string | null;
  via: string | null;
  description: string | null;
  detectedExtensions?: any;
  relatedLinks?: any[];
  jobId?: string | null;
  link?: string | null;
}

export interface JobsResult {
  count?: number;
  jobs?: JobResult[];
  raw?: string;
}

export interface UploadAndSearchResponse {
  userId: string;
  vector?: {
    namespace: string;
    chunksCount: number;
  };
  cvAnalysis: CvAnalysis;
  jobsResult: JobsResult;
}

export interface SearchJobsRequest {
  userId: string;
  location: string;
  jobType?: string;
  remote?: boolean;
  postedWithin: PostedWithin;
}

@Injectable({
  providedIn: 'root',
})
export class CvAiService {
  private readonly baseUrl = environment.apiBaseUrl;

  constructor(private readonly http: HttpClient) {}

  uploadAndSearch(payload: {
    cv: File;
    userId: string;
    location: string;
    jobType?: string;
    remote?: boolean;
    postedWithin: PostedWithin;
  }): Observable<UploadAndSearchResponse> {
    const formData = new FormData();

    formData.append('cv', payload.cv);
    formData.append('userId', payload.userId);
    formData.append('location', payload.location);
    formData.append('postedWithin', payload.postedWithin);

    if (payload.jobType) {
      formData.append('jobType', payload.jobType);
    }

    if (payload.remote !== undefined) {
      formData.append('remote', String(payload.remote));
    }

    return this.http.post<UploadAndSearchResponse>(
      `${this.baseUrl}/cv/upload-and-search`,
      formData
    );
  }

  analyzeOnly(userId: string): Observable<{
    userId: string;
    cvAnalysis: CvAnalysis;
  }> {
    return this.http.post<{
      userId: string;
      cvAnalysis: CvAnalysis;
    }>(`${this.baseUrl}/cv/analyze-only`, { userId });
  }

  searchJobs(payload: SearchJobsRequest): Observable<UploadAndSearchResponse> {
    return this.http.post<UploadAndSearchResponse>(
      `${this.baseUrl}/cv/search-jobs`,
      payload
    );
  }
}