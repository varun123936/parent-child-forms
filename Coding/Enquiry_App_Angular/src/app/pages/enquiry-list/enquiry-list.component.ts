import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { catchError, forkJoin, of } from 'rxjs';
import { Category, Enquiry, EnquiryFilterRequest, Status } from '../../models/enquiry.models';
import { AuthService } from '../../services/auth.service';
import { EnquiryApiService } from '../../services/enquiry-api.service';

@Component({
  selector: 'app-enquiry-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './enquiry-list.component.html',
  styleUrl: './enquiry-list.component.css'
})
export class EnquiryListComponent implements OnInit {
  private readonly formBuilder = inject(FormBuilder);
  private readonly enquiryApiService = inject(EnquiryApiService);
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);

  readonly filterForm = this.formBuilder.nonNullable.group({
    searchText: [''],
    categoryId: [0],
    statusId: [0]
  });

  enquiries: Enquiry[] = [];
  categories: Category[] = [];
  statuses: Status[] = [];

  isLoading = true;
  isFiltering = false;
  errorMessage = '';

  get canDeleteEnquiry(): boolean {
    return this.authService.hasRole('admin');
  }

  ngOnInit(): void {
    this.loadInitialData();
  }

  applyFilter(): void {
    const formValue = this.filterForm.getRawValue();
    const payload: EnquiryFilterRequest = {};

    if (formValue.searchText.trim()) {
      payload.searchText = formValue.searchText.trim();
    }
    if (formValue.categoryId > 0) {
      payload.categoryId = formValue.categoryId;
    }
    if (formValue.statusId > 0) {
      payload.statusId = formValue.statusId;
    }

    const hasAnyFilter = Object.keys(payload).length > 0;
    if (!hasAnyFilter) {
      this.loadEnquiries();
      return;
    }

    this.isFiltering = true;
    this.errorMessage = '';
    this.enquiryApiService.filterEnquiries(payload).subscribe({
      next: (result) => {
        this.enquiries = result;
      },
      error: () => {
        this.errorMessage = 'Unable to filter enquiries.';
      },
      complete: () => {
        this.isFiltering = false;
      }
    });
  }

  resetFilter(): void {
    this.filterForm.setValue({
      searchText: '',
      categoryId: 0,
      statusId: 0
    });
    this.loadEnquiries();
  }

  editEnquiry(enquiry: Enquiry): void {
    const id = this.getEnquiryId(enquiry);
    if (!id) {
      return;
    }

    void this.router.navigate(['/submit-enquiry', id]);
  }

  deleteEnquiry(enquiry: Enquiry): void {
    const id = this.getEnquiryId(enquiry);
    if (!id) {
      return;
    }

    const title = this.getEnquiryTitle(enquiry);
    const isConfirmed = confirm(`Delete enquiry "${title}"?`);
    if (!isConfirmed) {
      return;
    }

    if (!this.canDeleteEnquiry) {
      this.errorMessage = 'Only admin can delete enquiries.';
      return;
    }

    this.enquiryApiService.deleteEnquiry(id).subscribe({
      next: () => {
        this.enquiries = this.enquiries.filter((item) => this.getEnquiryId(item) !== id);
      },
      error: () => {
        this.errorMessage = 'Unable to delete enquiry.';
      }
    });
  }

  getEnquiryId(enquiry: Enquiry): number {
    return enquiry.enquiryId ?? enquiry.id ?? 0;
  }

  getEnquiryTitle(enquiry: Enquiry): string {
    return enquiry.title ?? enquiry.enquiryTitle ?? enquiry.subject ?? '-';
  }

  getCustomerName(enquiry: Enquiry): string {
    return enquiry.customerName ?? enquiry.fullName ?? enquiry.name ?? '-';
  }

  getCategoryDisplay(enquiry: Enquiry): string {
    if (enquiry.categoryName ?? enquiry.category) {
      return (enquiry.categoryName ?? enquiry.category) as string;
    }

    if (!enquiry.categoryId) {
      return '-';
    }

    const category = this.categories.find((item) => this.getCategoryId(item) === enquiry.categoryId);
    return category ? this.getCategoryName(category) : `#${enquiry.categoryId}`;
  }

  getStatusDisplay(enquiry: Enquiry): string {
    if (enquiry.statusName ?? enquiry.status) {
      return (enquiry.statusName ?? enquiry.status) as string;
    }

    if (!enquiry.statusId) {
      return '-';
    }

    const status = this.statuses.find((item) => this.getStatusId(item) === enquiry.statusId);
    return status ? this.getStatusName(status) : `#${enquiry.statusId}`;
  }

  getCreatedOn(enquiry: Enquiry): string {
    const value = enquiry.createdOn ?? enquiry.createdDate ?? enquiry.createdAt;
    if (!value) {
      return '-';
    }

    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? value : parsed.toLocaleDateString();
  }

  private loadInitialData(): void {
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
        this.errorMessage = 'Unable to load enquiry data.';
      },
      complete: () => {
        this.isLoading = false;
      }
    });
  }

  private loadEnquiries(): void {
    this.isLoading = true;
    this.errorMessage = '';
    this.enquiryApiService.getEnquiries().subscribe({
      next: (result) => {
        this.enquiries = result;
      },
      error: () => {
        this.errorMessage = 'Unable to load enquiries.';
      },
      complete: () => {
        this.isLoading = false;
      }
    });
  }

  private getCategoryId(category: Category): number {
    return category.categoryId ?? category.id ?? 0;
  }

  private getCategoryName(category: Category): string {
    return category.categoryName ?? category.name ?? '-';
  }

  private getStatusId(status: Status): number {
    return status.statusId ?? status.id ?? 0;
  }

  private getStatusName(status: Status): string {
    return status.statusName ?? status.name ?? '-';
  }
}
