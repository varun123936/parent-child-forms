export type CheckoutStepId =
  | 'customer'
  | 'shipping'
  | 'billing'
  | 'payment'
  | 'review'
  | 'submit';

export interface CustomerDetails {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
}

export interface AddressDetails {
  street: string;
  city: string;
  region: string;
  postalCode: string;
  country: string;
}

export type PaymentMethod = 'card' | 'paypal' | '';

export interface PaymentDetails {
  method: PaymentMethod;
  paymentToken: string;
}

export interface CheckoutFormValue {
  customer: CustomerDetails;
  shipping: AddressDetails;
  billing: AddressDetails;
  billingSameAsShipping: boolean;
  payment: PaymentDetails;
}

export interface CheckoutDraft {
  id: string;
  status: 'draft';
  currentStep: CheckoutStepId;
  form: CheckoutFormValue;
  updatedAt: string;
}
