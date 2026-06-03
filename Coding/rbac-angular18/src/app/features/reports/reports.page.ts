import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-reports-page',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './reports.page.html',
  styleUrl: './reports.page.scss'
})
export class ReportsPageComponent {
  readonly reports = [
    { name: 'Quarterly risk review', owner: 'Risk team', updated: '2 hours ago', status: 'Ready' },
    { name: 'Onboarding conversions', owner: 'Growth', updated: 'Yesterday', status: 'Draft' },
    { name: 'Policy audit export', owner: 'Compliance', updated: '2 days ago', status: 'Ready' }
  ];
}
