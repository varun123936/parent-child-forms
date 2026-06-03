import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { FieldConfig } from '../../models/field-config.interface';
import { DynamicFieldComponent } from '../dynamic-field/dynamic-field.component';

type DynamicFieldType = FieldConfig['type'];

interface DynamicFormModel {
  dynamicField: FormControl<string | boolean>;
}

@Component({
  selector: 'app-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, DynamicFieldComponent],
  templateUrl: './form.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FormComponent {
  readonly fieldTypeOptions: ReadonlyArray<{ label: string; value: DynamicFieldType }> = [
    { label: 'Text', value: 'text' },
    { label: 'Checkbox', value: 'checkbox' },
    { label: 'Select', value: 'select' },
    { label: 'Radio', value: 'radio' },
    { label: 'Textarea', value: 'textarea' },
  ];

  private readonly choiceOptions: ReadonlyArray<{ label: string; value: string }> = [
    { label: 'Option A', value: 'A' },
    { label: 'Option B', value: 'B' },
    { label: 'Option C', value: 'C' },
  ];

  private readonly labels: Record<DynamicFieldType, string> = {
    text: 'Text Input',
    checkbox: 'Checkbox Input',
    textarea: 'Textarea Input',
    select: 'Select Input',
    radio: 'Radio Input',
  };

  readonly selectedFieldType = signal<DynamicFieldType>('text');
  readonly isRequired = signal<boolean>(true);
  readonly submitted = signal<boolean>(false);

  readonly form = new FormGroup<DynamicFormModel>({
    dynamicField: new FormControl<string | boolean>('', { nonNullable: true }),
  });

  readonly fieldConfig = computed<FieldConfig>(() => {
    const type = this.selectedFieldType();
    return {
      type,
      name: 'dynamicField',
      label: this.labels[type],
      options: type === 'select' || type === 'radio' ? [...this.choiceOptions] : undefined,
      required: this.isRequired(),
    };
  });

  constructor() {
    this.applyRequiredValidator();
  }

  get dynamicFieldControl(): FormControl<string | boolean> {
    return this.form.controls.dynamicField;
  }

  onFieldTypeChange(event: Event): void {
    const nextType = (event.target as HTMLSelectElement).value as DynamicFieldType;
    if (nextType === this.selectedFieldType()) {
      return;
    }

    this.selectedFieldType.set(nextType);
    this.dynamicFieldControl.reset(nextType === 'checkbox' ? false : '');
    this.dynamicFieldControl.markAsPristine();
    this.dynamicFieldControl.markAsUntouched();
    this.applyRequiredValidator();
  }

  onRequiredChange(event: Event): void {
    const required = (event.target as HTMLInputElement).checked;
    this.isRequired.set(required);
    this.applyRequiredValidator();
  }

  onSubmit(): void {
    this.submitted.set(true);

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    console.log('Submitted value:', this.form.getRawValue());
  }

  trackByType(_: number, option: { label: string; value: DynamicFieldType }): string {
    return option.value;
  }

  private applyRequiredValidator(): void {
    if (!this.isRequired()) {
      this.dynamicFieldControl.setValidators([]);
    } else if (this.selectedFieldType() === 'checkbox') {
      this.dynamicFieldControl.setValidators([Validators.requiredTrue]);
    } else {
      this.dynamicFieldControl.setValidators([Validators.required]);
    }

    this.dynamicFieldControl.updateValueAndValidity();
  }
}
