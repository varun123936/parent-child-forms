export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: 'admin' | 'agent';
}

export interface LoginResponseData {
  user: AuthUser;
  token: string;
}

export interface ApiEnvelope<T> {
  error: string[];
  result: boolean;
  data: T;
  message: string;
}

export interface Enquiry {
  id?: number;
  enquiryId?: number;
  title?: string;
  enquiryTitle?: string;
  subject?: string;
  customerName?: string;
  fullName?: string;
  name?: string;
  email?: string;
  phone?: string;
  phoneNumber?: string;
  mobileNo?: string;
  message?: string;
  description?: string;
  enquiryDescription?: string;
  categoryId?: number;
  categoryName?: string;
  category?: string;
  statusId?: number;
  statusName?: string;
  status?: string;
  createdOn?: string;
  createdDate?: string;
  createdAt?: string;
}

export interface EnquiryPayload {
  title: string;
  customerName: string;
  email: string;
  phone: string;
  categoryId: number;
  statusId: number;
  message: string;
}

export interface EnquiryFilterRequest {
  searchText?: string;
  categoryId?: number;
  statusId?: number;
  fromDate?: string;
  toDate?: string;
}

export interface Category {
  id?: number;
  categoryId?: number;
  categoryName?: string;
  name?: string;
  description?: string;
}

export interface CategoryPayload {
  categoryName: string;
  description?: string;
}

export interface Status {
  id?: number;
  statusId?: number;
  statusName?: string;
  name?: string;
  description?: string;
}

export interface StatusPayload {
  statusName: string;
  description?: string;
}
