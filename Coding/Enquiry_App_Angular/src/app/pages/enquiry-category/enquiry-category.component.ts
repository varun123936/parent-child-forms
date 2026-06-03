import { HttpErrorResponse } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Category, CategoryPayload } from '../../models/enquiry.models';
import { EnquiryApiService } from '../../services/enquiry-api.service';

@Component({
  selector: 'app-enquiry-category',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './enquiry-category.component.html',
  styleUrl: './enquiry-category.component.css'
})
export class EnquiryCategoryComponent implements OnInit {
  private readonly formBuilder = inject(FormBuilder);
  private readonly enquiryApiService = inject(EnquiryApiService);

  readonly categoryForm = this.formBuilder.nonNullable.group({
    categoryName: ['', [Validators.required, Validators.maxLength(80)]],
    description: ['', [Validators.maxLength(250)]]
  });

  categories: Category[] = [];
  editingCategoryId: number | null = null;
  isLoading = true;
  isSubmitting = false;
  errorMessage = '';

  ngOnInit(): void {
    this.loadCategories();
  }

  submit(): void {
    if (this.categoryForm.invalid) {
      this.categoryForm.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;
    this.errorMessage = '';

    const payload: CategoryPayload = this.categoryForm.getRawValue();
    const request$ =
      this.editingCategoryId !== null
        ? this.enquiryApiService.updateCategory(this.editingCategoryId, payload)
        : this.enquiryApiService.createCategory(payload);

    request$.subscribe({
      next: () => {
        this.resetForm();
        this.loadCategories();
      },
      error: (error: unknown) => {
        this.errorMessage = this.formatApiError(error, 'Unable to save category.');
      },
      complete: () => {
        this.isSubmitting = false;
      }
    });
  }

  editCategory(category: Category): void {
    this.editingCategoryId = this.getCategoryId(category) || null;
    this.categoryForm.patchValue({
      categoryName: this.getCategoryName(category),
      description: category.description ?? ''
    });
  }

  cancelEdit(): void {
    this.resetForm();
  }

  deleteCategory(category: Category): void {
    const id = this.getCategoryId(category);
    if (!id) {
      return;
    }

    const isConfirmed = confirm(`Delete category "${this.getCategoryName(category)}"?`);
    if (!isConfirmed) {
      return;
    }

    this.enquiryApiService.deleteCategory(id).subscribe({
      next: () => {
        this.categories = this.categories.filter((item) => this.getCategoryId(item) !== id);
      },
      error: (error: unknown) => {
        this.errorMessage = this.formatApiError(error, 'Unable to delete category.');
      }
    });
  }

  getCategoryId(category: Category): number {
    return category.categoryId ?? category.id ?? 0;
  }

  getCategoryName(category: Category): string {
    return category.categoryName ?? category.name ?? '-';
  }

  private loadCategories(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.enquiryApiService.getCategories().subscribe({
      next: (result) => {
        this.categories = result;
      },
      error: (error: unknown) => {
        this.errorMessage = this.formatApiError(error, 'Unable to load categories.');
      },
      complete: () => {
        this.isLoading = false;
      }
    });
  }

  private resetForm(): void {
    this.editingCategoryId = null;
    this.categoryForm.reset({
      categoryName: '',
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
