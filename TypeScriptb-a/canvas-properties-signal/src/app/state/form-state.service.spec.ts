import { TestBed } from '@angular/core/testing';

import { Field, FormStateService } from './form-state.service';

// Signals power the service; this spec only validates outputs.
describe('FormStateService', () => {
  let service: FormStateService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(FormStateService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should return initial fields', () => {
    const initialFields: Field[] = [
      { id: 1, type: 'input', label: 'First Name' },
      { id: 2, type: 'checkbox', label: 'Accept Terms' },
      { id: 3, type: 'button', label: 'Submit' }
    ];

    expect(service.getSnapshot()).toEqual(initialFields);
  });
});
