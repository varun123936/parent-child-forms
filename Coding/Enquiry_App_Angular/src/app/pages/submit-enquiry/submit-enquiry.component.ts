import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { catchError, forkJoin, of } from 'rxjs';
import { Category, Enquiry, EnquiryPayload, Status } from '../../models/enquiry.models';
import { EnquiryApiService } from '../../services/enquiry-api.service';

@Component({
  selector: 'app-submit-enquiry',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './submit-enquiry.component.html',
  styleUrl: './submit-enquiry.component.css'
})
export class SubmitEnquiryComponent implements OnInit {
  private readonly formBuilder = inject(FormBuilder);
  private readonly enquiryApiService = inject(EnquiryApiService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly enquiryForm = this.formBuilder.nonNullable.group({
    title: ['', [Validators.required, Validators.maxLength(120)]],
    customerName: ['', [Validators.required, Validators.maxLength(120)]],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', [Validators.required, Validators.maxLength(20)]],
    categoryId: [0, [Validators.required, Validators.min(1)]],
    statusId: [0, [Validators.required, Validators.min(1)]],
    message: ['', [Validators.required, Validators.maxLength(1000)]]
  });

  categories: Category[] = [];
  statuses: Status[] = [];

  enquiryId: number | null = null;
  isEditMode = false;
  isLoading = true;
  isSubmitting = false;
  errorMessage = '';

  ngOnInit(): void {
    this.prepareForm();
  }

  submit(): void {
    if (this.enquiryForm.invalid) {
      this.enquiryForm.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;
    this.errorMessage = '';

    const payload: EnquiryPayload = this.enquiryForm.getRawValue();
    const request$ =
      this.isEditMode && this.enquiryId !== null
        ? this.enquiryApiService.updateEnquiry(this.enquiryId, payload)
        : this.enquiryApiService.createEnquiry(payload);

    request$.subscribe({
      next: () => {
        void this.router.navigate(['/enquiry-list']);
      },
      error: () => {
        this.errorMessage = this.isEditMode ? 'Unable to update enquiry.' : 'Unable to create enquiry.';
        this.isSubmitting = false;
      },
      complete: () => {
        this.isSubmitting = false;
      }
    });
  }

  private prepareForm(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    const parsedId = idParam ? Number(idParam) : Number.NaN;
    this.enquiryId = Number.isNaN(parsedId) ? null : parsedId;
    this.isEditMode = this.enquiryId !== null;

    const enquiryRequest$ =
      this.enquiryId !== null
        ? this.enquiryApiService.getEnquiryById(this.enquiryId).pipe(catchError(() => of(null)))
        : of(null);

    forkJoin({
      categories: this.enquiryApiService.getCategories().pipe(catchError(() => of([] as Category[]))),
      statuses: this.enquiryApiService.getStatuses().pipe(catchError(() => of([] as Status[]))),
      enquiry: enquiryRequest$
    }).subscribe({
      next: ({ categories, statuses, enquiry }) => {
        this.categories = categories;
        this.statuses = statuses;
        if (enquiry) {
          this.patchFromEnquiry(enquiry);
        }
      },
      error: () => {
        this.errorMessage = 'Unable to load lookup data.';
      },
      complete: () => {
        this.isLoading = false;
      }
    });
  }

  private patchFromEnquiry(enquiry: Enquiry): void {
    this.enquiryForm.patchValue({
      title: enquiry.title ?? enquiry.enquiryTitle ?? enquiry.subject ?? '',
      customerName: enquiry.customerName ?? enquiry.fullName ?? enquiry.name ?? '',
      email: enquiry.email ?? '',
      phone: enquiry.phone ?? enquiry.mobileNo ?? enquiry.phoneNumber ?? '',
      categoryId: enquiry.categoryId ?? 0,
      statusId: enquiry.statusId ?? 0,
      message: enquiry.message ?? enquiry.enquiryDescription ?? enquiry.description ?? ''
    });
  }
}
