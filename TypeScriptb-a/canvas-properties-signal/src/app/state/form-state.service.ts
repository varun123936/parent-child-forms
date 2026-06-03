import { Injectable, computed, effect, signal } from '@angular/core';

export interface Field {
  id: number;
  type: 'input' | 'checkbox' | 'button';
  label: string;
}

@Injectable({
  providedIn: 'root'
})
export class FormStateService {

  // Signals replace RxJS subjects for state storage and consumption.
  private readonly fieldsSignal = signal<Field[]>([
    { id: 1, type: 'input', label: 'First Name' },
    { id: 2, type: 'checkbox', label: 'Accept Terms' },
    { id: 3, type: 'button', label: 'Submit' },
  ]);

  // Read-only signal exposed to templates; consume with state.fields().
  readonly fields = this.fieldsSignal.asReadonly();

  // Track only the selected id; derive the selected field via computed().
  private readonly selectedIdSignal = signal<number | null>(null);
  readonly selectedField = computed(() => {
    const id = this.selectedIdSignal();
    return id === null
      ? null
      : this.fieldsSignal().find(field => field.id === id) ?? null;
  });

  constructor() {
    // effect() keeps selection valid if the fields list ever changes.
    effect(() => {
      const id = this.selectedIdSignal();
      if (id === null) return;
      const exists = this.fieldsSignal().some(field => field.id === id);
      if (!exists) {
        this.selectedIdSignal.set(null);
      }
    });
  }

  selectField(field: Field) {
    this.selectedIdSignal.set(field.id);
  }

  updateLabel(newLabel: string) {
    const selectedId = this.selectedIdSignal();
    if (selectedId === null) return;

    // Immutable update via signal.update().
    this.fieldsSignal.update(fields =>
      fields.map(field =>
        field.id === selectedId ? { ...field, label: newLabel } : field
      )
    );
  }

  getSnapshot() {
    // Snapshot access reads the current signal value.
    return this.fieldsSignal();
  }
}
