import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

import { MOCK_USERS } from '../../core/mock/mock-users';

@Component({
  selector: 'app-admin-page',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin.page.html',
  styleUrl: './admin.page.scss'
})
export class AdminPageComponent {
  readonly users = MOCK_USERS;
}
