import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home.component';
import { LoginComponent } from './pages/login/login.component';
import { SubmitEnquiryComponent } from './pages/submit-enquiry/submit-enquiry.component';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { EnquiryListComponent } from './pages/enquiry-list/enquiry-list.component';
import { EnquiryCategoryComponent } from './pages/enquiry-category/enquiry-category.component';
import { EnquiryStatusComponent } from './pages/enquiry-status/enquiry-status.component';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full'
  },
  {
    path: 'home',
    component: HomeComponent
  },
  {
    path: 'login',
    component: LoginComponent
  },
  {
    path: 'dashboard',
    component: DashboardComponent,
    canActivate: [authGuard]
  },
  {
    path: 'enquiry-list',
    component: EnquiryListComponent,
    canActivate: [authGuard]
  },
  {
    path: 'submit-enquiry',
    component: SubmitEnquiryComponent,
    canActivate: [authGuard]
  },
  {
    path: 'submit-enquiry/:id',
    component: SubmitEnquiryComponent,
    canActivate: [authGuard]
  },
  {
    path: 'enquiry-category',
    component: EnquiryCategoryComponent,
    canActivate: [authGuard],
    data: { roles: ['admin'] }
  },
  {
    path: 'enquiry-status',
    component: EnquiryStatusComponent,
    canActivate: [authGuard],
    data: { roles: ['admin'] }
  },
  {
    path: '**',
    redirectTo: 'home'
  }
];

