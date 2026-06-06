import { CommonModule } from '@angular/common';
import { Component, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PostedWithin, CvAnalysis, JobResult, CvAiService } from './services';


@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  selectedFile = signal<File | null>(null);
  fileName = signal<string>('');

  userId = signal<string>('user-live-1');
  location = signal<string>('Jordan');
  jobType = signal<string>('full time');
  remote = signal<boolean>(false);
  postedWithin = signal<PostedWithin>('month');

  isLoading = signal<boolean>(false);
  errorMessage = signal<string>('');

  cvAnalysis = signal<CvAnalysis | null>(null);
  jobs = signal<JobResult[]>([]);
  vectorInfo = signal<{ namespace: string; chunksCount: number } | null>(null);

  hasResults = computed(() => !!this.cvAnalysis() || this.jobs().length > 0);

  constructor(private readonly cvAiService: CvAiService) {}

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] ?? null;

    this.selectedFile.set(file);
    this.fileName.set(file?.name ?? '');
    this.errorMessage.set('');
  }

  uploadAndSearch(): void {
    const cv = this.selectedFile();

    if (!cv) {
      this.errorMessage.set('Please select a CV PDF file first.');
      return;
    }

    if (!this.userId().trim()) {
      this.errorMessage.set('User ID is required.');
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set('');

    this.cvAiService
      .uploadAndSearch({
        cv,
        userId: this.userId().trim(),
        location: this.location().trim() || 'Jordan',
        jobType: this.jobType().trim() || undefined,
        remote: this.remote(),
        postedWithin: this.postedWithin(),
      })
      .subscribe({
        next: (response) => {
          this.cvAnalysis.set(response.cvAnalysis);
          this.jobs.set(response.jobsResult?.jobs ?? []);
          this.vectorInfo.set(response.vector ?? null);
          this.isLoading.set(false);
        },
        error: (error) => {
          this.errorMessage.set(this.getErrorMessage(error));
          this.isLoading.set(false);
        },
      });
  }

  analyzeOnly(): void {
    if (!this.userId().trim()) {
      this.errorMessage.set('User ID is required.');
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set('');

    this.cvAiService.analyzeOnly(this.userId().trim()).subscribe({
      next: (response) => {
        this.cvAnalysis.set(response.cvAnalysis);
        this.isLoading.set(false);
      },
      error: (error) => {
        this.errorMessage.set(this.getErrorMessage(error));
        this.isLoading.set(false);
      },
    });
  }

  searchJobsOnly(): void {
    if (!this.userId().trim()) {
      this.errorMessage.set('User ID is required.');
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set('');

    this.cvAiService
      .searchJobs({
        userId: this.userId().trim(),
        location: this.location().trim() || 'Jordan',
        jobType: this.jobType().trim() || undefined,
        remote: this.remote(),
        postedWithin: this.postedWithin(),
      })
      .subscribe({
        next: (response) => {
          this.cvAnalysis.set(response.cvAnalysis);
          this.jobs.set(response.jobsResult?.jobs ?? []);
          this.isLoading.set(false);
        },
        error: (error) => {
          this.errorMessage.set(this.getErrorMessage(error));
          this.isLoading.set(false);
        },
      });
  }

  reset(): void {
    this.selectedFile.set(null);
    this.fileName.set('');
    this.cvAnalysis.set(null);
    this.jobs.set([]);
    this.vectorInfo.set(null);
    this.errorMessage.set('');
  }

  private getErrorMessage(error: any): string {
    return (
      error?.error?.error ||
      error?.error?.message ||
      error?.message ||
      'Something went wrong.'
    );
  }
}