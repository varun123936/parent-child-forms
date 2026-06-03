import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { catchError, forkJoin, of } from 'rxjs';
import { Category, Enquiry, Status } from '../../models/enquiry.models';
import { EnquiryApiService } from '../../services/enquiry-api.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent implements OnInit {
  enquiries: Enquiry[] = [];
  categories: Category[] = [];
  statuses: Status[] = [];

  isLoading = true;
  errorMessage = '';

  constructor(private readonly enquiryApiService: EnquiryApiService) {}

  ngOnInit(): void {
    this.loadDashboard();
  }

  get enquiryCount(): number {
    return this.enquiries.length;
  }

  get categoryCount(): number {
    return this.categories.length;
  }

  get statusCount(): number {
    return this.statuses.length;
  }

  get recentEnquiries(): Enquiry[] {
    return this.enquiries.slice(0, 5);
  }

  getEnquiryId(enquiry: Enquiry): number {
    return enquiry.enquiryId ?? enquiry.id ?? 0;
  }

  getEnquiryTitle(enquiry: Enquiry): string {
    return enquiry.title ?? enquiry.enquiryTitle ?? enquiry.subject ?? '-';
  }

  getEnquiryStatus(enquiry: Enquiry): string {
    if (enquiry.statusName ?? enquiry.status) {
      return (enquiry.statusName ?? enquiry.status) as string;
    }

    if (!enquiry.statusId) {
      return '-';
    }

    const status = this.statuses.find((item) => this.getStatusId(item) === enquiry.statusId);
    return status ? this.getStatusName(status) : `#${enquiry.statusId}`;
  }

  private loadDashboard(): void {
    this.isLoading = true;
    this.errorMessage = '';

    forkJoin({
      enquiries: this.enquiryApiService.getEnquiries().pipe(catchError(() => of([] as Enquiry[]))),
      categories: this.enquiryApiService.getCategories().pipe(catchError(() => of([] as Category[]))),
      statuses: this.enquiryApiService.getStatuses().pipe(catchError(() => of([] as Status[])))
    }).subscribe({
      next: ({ enquiries, categories, statuses }) => {
        this.enquiries = enquiries;
        this.categories = categories;
        this.statuses = statuses;
      },
      error: () => {
        this.errorMessage = 'Unable to load dashboard data.';
      },
      complete: () => {
        this.isLoading = false;
      }
    });
  }

  private getStatusId(status: Status): number {
    return status.statusId ?? status.id ?? 0;
  }

  private getStatusName(status: Status): string {
    return status.statusName ?? status.name ?? '-';
  }
}
