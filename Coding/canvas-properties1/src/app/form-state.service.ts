import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface Field {
  id: number;
  type: 'input' | 'checkbox' | 'button';
  label: string;
}

@Injectable({
  providedIn: 'root'
})
export class FormStateService {
// 🔹 fields state
  private fieldsSubject = new BehaviorSubject<Field[]>([
    { id: 1, type: 'input', label: 'First Name' },
    { id: 2, type: 'checkbox', label: 'Accept Terms' },
    { id: 3, type: 'button', label: 'Submit' }
  ]);

  fields$ = this.fieldsSubject.asObservable();

  // 🔹 selected field state
  private selectedFieldSubject = new BehaviorSubject<Field | null>(null);
  selectedField$ = this.selectedFieldSubject.asObservable();

  // 🔹 actions
  selectField(field: Field) {
    this.selectedFieldSubject.next(field);
  }

 updateLabel(newLabel: string) {
  const selected = this.selectedFieldSubject.value;
  if (!selected) return;

  // 1️⃣ Create NEW array with NEW object
  const updatedFields = this.fieldsSubject.value.map(field =>
    field.id === selected.id
      ? { ...field, label: newLabel }
      : field
  );

  // 2️⃣ Emit new fields array
  this.fieldsSubject.next(updatedFields);

  // 3️⃣ Update selected field reference
  const updatedSelected =
    updatedFields.find(f => f.id === selected.id) ?? null;

  this.selectedFieldSubject.next(updatedSelected);
}


  constructor() { }
}
