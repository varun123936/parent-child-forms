import { HttpErrorResponse } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Status, StatusPayload } from '../../models/enquiry.models';
import { EnquiryApiService } from '../../services/enquiry-api.service';

@Component({
  selector: 'app-enquiry-status',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './enquiry-status.component.html',
  styleUrl: './enquiry-status.component.css'
})
export class EnquiryStatusComponent implements OnInit {
  private readonly formBuilder = inject(FormBuilder);
  private readonly enquiryApiService = inject(EnquiryApiService);

  readonly statusForm = this.formBuilder.nonNullable.group({
    statusName: ['', [Validators.required, Validators.maxLength(80)]],
    description: ['', [Validators.maxLength(250)]]
  });

  statuses: Status[] = [];
  editingStatusId: number | null = null;
  isLoading = true;
  isSubmitting = false;
  errorMessage = '';

  ngOnInit(): void {
    this.loadStatuses();
  }

  submit(): void {
    if (this.statusForm.invalid) {
      this.statusForm.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;
    this.errorMessage = '';

    const payload: StatusPayload = this.statusForm.getRawValue();
    const request$ =
      this.editingStatusId !== null
        ? this.enquiryApiService.updateStatus(this.editingStatusId, payload)
        : this.enquiryApiService.createStatus(payload);

    request$.subscribe({
      next: () => {
        this.resetForm();
        this.loadStatuses();
      },
      error: (error: unknown) => {
        this.errorMessage = this.formatApiError(error, 'Unable to save status.');
      },
      complete: () => {
        this.isSubmitting = false;
      }
    });
  }

  editStatus(status: Status): void {
    this.editingStatusId = this.getStatusId(status) || null;
    this.statusForm.patchValue({
      statusName: this.getStatusName(status),
      description: status.description ?? ''
    });
  }

  cancelEdit(): void {
    this.resetForm();
  }

  deleteStatus(status: Status): void {
    const id = this.getStatusId(status);
    if (!id) {
      return;
    }

    const isConfirmed = confirm(`Delete status "${this.getStatusName(status)}"?`);
    if (!isConfirmed) {
      return;
    }

    this.enquiryApiService.deleteStatus(id).subscribe({
      next: () => {
        this.statuses = this.statuses.filter((item) => this.getStatusId(item) !== id);
      },
      error: (error: unknown) => {
        this.errorMessage = this.formatApiError(error, 'Unable to delete status.');
      }
    });
  }

  getStatusId(status: Status): number {
    return status.statusId ?? status.id ?? 0;
  }

  getStatusName(status: Status): string {
    return status.statusName ?? status.name ?? '-';
  }

  private loadStatuses(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.enquiryApiService.getStatuses().subscribe({
      next: (result) => {
        this.statuses = result;
      },
      error: (error: unknown) => {
        this.errorMessage = this.formatApiError(error, 'Unable to load statuses.');
      },
      complete: () => {
        this.isLoading = false;
      }
    });
  }

  private resetForm(): void {
    this.editingStatusId = null;
    this.statusForm.reset({
      statusName: '',
      description: ''
    });
  }

  private formatApiError(error: unknown, fallbackMessage: string): string {
    if (!(error instanceof HttpErrorResponse)) {
      return fallbackMessage;
    }

    const status = error.status ? ` (HTTP ${error.status})` : '';
    return `${fallbackMessage}${status}`;
  }
}
