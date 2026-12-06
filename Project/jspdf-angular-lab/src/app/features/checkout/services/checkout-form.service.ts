import { inject, Injectable } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup
} from '@angular/forms';
import { PaymentMethod } from '../models/checkout.models';

type CustomerControls = {
  firstName: FormControl<string>;
  lastName: FormControl<string>;
  email: FormControl<string>;
  phone: FormControl<string>;
};

type AddressControls = {
  street: FormControl<string>;
  city: FormControl<string>;
  region: FormControl<string>;
  postalCode: FormControl<string>;
  country: FormControl<string>;
};

type PaymentControls = {
  method: FormControl<PaymentMethod>;
  paymentToken: FormControl<string>;
};

export type CheckoutFormControls = {
  customer: FormGroup<CustomerControls>;
  shipping: FormGroup<AddressControls>;
  billing: FormGroup<AddressControls>;
  billingSameAsShipping: FormControl<boolean>;
  payment: FormGroup<PaymentControls>;
};

@Injectable({ providedIn: 'root' })
export class CheckoutFormService {
  private readonly formBuilder = inject(FormBuilder).nonNullable;

  readonly form: FormGroup<CheckoutFormControls> = this.formBuilder.group({
    customer: this.formBuilder.group({
      firstName: '',
      lastName: '',
      email: '',
      phone: ''
    }),
    shipping: this.createAddressGroup(),
    billing: this.createAddressGroup(),
    billingSameAsShipping: false,
    payment: this.formBuilder.group({
      method: this.formBuilder.control<PaymentMethod>(''),
      paymentToken: ''
    })
  });

  private createAddressGroup(): FormGroup<AddressControls> {
    return this.formBuilder.group({
      street: '',
      city: '',
      region: '',
      postalCode: '',
      country: ''
    });
  }
}
