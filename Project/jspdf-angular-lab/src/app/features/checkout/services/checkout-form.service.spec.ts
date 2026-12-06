import { TestBed } from '@angular/core/testing';
import { CheckoutFormService } from './checkout-form.service';

describe('CheckoutFormService', () => {
  let service: CheckoutFormService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CheckoutFormService);
  });

  it('creates a nested form with a value shape matching the checkout model', () => {
    expect(service.form.getRawValue()).toEqual({
      customer: {
        firstName: '',
        lastName: '',
        email: '',
        phone: ''
      },
      shipping: {
        street: '',
        city: '',
        region: '',
        postalCode: '',
        country: ''
      },
      billing: {
        street: '',
        city: '',
        region: '',
        postalCode: '',
        country: ''
      },
      billingSameAsShipping: false,
      payment: {
        method: '',
        paymentToken: ''
      }
    });
  });

  it('keeps form controls non-nullable when reset', () => {
    service.form.controls.customer.controls.firstName.setValue('Ada');
    service.form.reset();

    expect(service.form.controls.customer.controls.firstName.value).toBe('');
  });
});
